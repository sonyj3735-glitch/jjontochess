# 한국 서버 10개 티어(챌린저~아이언) 누적 메타 & 아이템 Delta 집계 스크립트
# - 기존 data/meta-state.json 에 새 매치를 계속 누적 합산 (덮어쓰기 X, 새 패치 시 자동 초기화)
# - 레벨별 기대 등수 대비 등수 변화(Place Delta) + 베이지안 스무딩으로 MetaTFT 방식 티어 산출
param(
  [string]$ApiKey = $env:RIOT_API_KEY,
  [int]$MatchesPerTier = 6,
  [switch]$Reset
)

[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RootDir = Split-Path -Parent $ScriptDir
$StatePath = Join-Path $RootDir "data\meta-state.json"
$OutJsonPath = Join-Path $RootDir "data\meta.json"
$OutJsPath = Join-Path $RootDir "js\meta-live.js"

if ([string]::IsNullOrWhiteSpace($ApiKey)) {
  Write-Host "Riot 개발자 포털(https://developer.riotgames.com/)에서 TFT API 키를 복사하세요." -ForegroundColor Cyan
  Write-Host "팁: 웹사이트에서 'COPY' 후 여기서는 그냥 엔터(Enter)만 눌러도 자동 입력됩니다!" -ForegroundColor Yellow
  $ApiKey = Read-Host "RIOT_API_KEY (복사했으면 그냥 엔터)"
}
if ([string]::IsNullOrWhiteSpace($ApiKey)) {
  try {
    $clip = (Get-Clipboard -Raw)
    if ($clip -and $clip.Trim() -match '^RGAPI-') {
      $ApiKey = $clip.Trim()
      Write-Host "클립보드에서 API 키를 자동으로 가져왔습니다!" -ForegroundColor Green
    }
  } catch {}
}
$ApiKey = ($ApiKey -replace '[\s"'']', '').Trim()
if ($ApiKey -notmatch '^RGAPI-[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$') {
  Write-Host "[오류] 올바른 RGAPI-... 키가 아닙니다. 포털에서 복사 후 다시 실행해 주세요." -ForegroundColor Red
  exit 1
}

$headers = @{ "X-Riot-Token" = $ApiKey }

function Invoke-RiotApi {
  param([string]$Url)
  for ($attempt = 1; $attempt -le 4; $attempt++) {
    try {
      Start-Sleep -Milliseconds 130
      return Invoke-RestMethod -Uri $Url -Headers $headers -Method Get -TimeoutSec 25
    } catch {
      $resp = $_.Exception.Response
      $code = if ($resp) { [int]$resp.StatusCode } else { 0 }
      if ($code -eq 429) {
        $waitSec = 12
        $retryHeader = $resp.Headers["Retry-After"]
        if ($retryHeader) { [int]::TryParse($retryHeader, [ref]$waitSec) | Out-Null }
        $waitSec = [Math]::Max(3, [Math]::Min($waitSec + 1, 130))
        Write-Host "  요청 제한(429) -> ${waitSec}초 대기 후 자동 재시도..." -ForegroundColor Yellow
        Start-Sleep -Seconds $waitSec
        continue
      }
      if ($code -eq 401 -or $code -eq 403) {
        Write-Host "[오류 $code] Riot API 키가 만료되었거나 TFT 권한이 없습니다." -ForegroundColor Red
        exit 1
      }
      throw $_
    }
  }
  throw "재시도 초과: $Url"
}

# 한국어 아이템 이름 매핑
$itemNameById = @{}
$itemNameByNorm = @{}
$itemsPath = Join-Path $RootDir "data\items.json"
if (Test-Path $itemsPath) {
  $itemsData = [IO.File]::ReadAllText($itemsPath, [Text.Encoding]::UTF8) | ConvertFrom-Json
  foreach ($it in $itemsData.items) {
    if ($it.id -and $it.name) {
      $itemNameById[$it.id] = [string]$it.name
      $norm = (([string]$it.id) -replace '^TFT\d*_Item_(Artifact_)?|^DA_', '' -replace '[^A-Za-z0-9]', '').ToLower()
      if ($norm -and -not $itemNameByNorm.ContainsKey($norm)) { $itemNameByNorm[$norm] = [string]$it.name }
    }
  }
}

# 한국어 챔피언 이름 매핑
$champNameByKey = @{}
$portPath = Join-Path $RootDir "js\champion-portraits.js"
if (Test-Path $portPath) {
  $pRaw = [IO.File]::ReadAllText($portPath, [Text.Encoding]::UTF8)
  if ($pRaw -match '(?s)window\.TFT_PORTRAITS\s*=\s*(\{.*?\});') {
    $pJson = $Matches[1] | ConvertFrom-Json
  } else {
    $pJson = (($pRaw -replace '^[\s\S]*?window\.TFT_PORTRAITS\s*=\s*', '') -replace ';\s*$', '') | ConvertFrom-Json
  }
  foreach ($prop in $pJson.PSObject.Properties) {
    $kor = $prop.Name
    $url = [string]$prop.Value
    if ($url -match '/([^/]+)\.png$') {
      $fileKey = ($Matches[1] -replace '^DA_|^TFT\d+_|^19_|19$|_19_', '').ToLower()
      if ($fileKey) { $champNameByKey[$fileKey] = $kor }
      $champNameByKey[$Matches[1].ToLower()] = $kor
    }
  }
}

$TRAIT_KO = @{
  '8bit' = '8비트'; 'eightbit' = '8비트'
  'beachpop' = '비치 팝'; 'classical' = '클래식'; 'hyperpop' = '하이퍼팝'
  'ionicspark' = 'Ionic Spark'; 'jazz' = '재즈'; 'kda' = 'K/DA'
  'pentakill' = '펜타킬'; 'truedamage' = 'True Damage'; 'heartsteel' = 'HEARTSTEEL'
  'rock' = '락'; 'indie' = '인디'; 'illbeats' = '일비트'; 'tango' = '탱고'
  'bodyguard' = '경호대'; 'juggernaut' = '전쟁기계'; 'frontman' = '프론트맨'
  'choreographer' = '안무가'; 'slayer' = '학살자'; 'renegade' = '무법자'
  'prodigy' = '신동'; 'starmaker' = '스타 제조기'; 'rapidfire' = '신속타격대'
  'trickshot' = '재주꾼'; 'marksman' = '명사수'; 'arcanist' = '비전 마법사'
  'spellweaver' = '주문술사'; 'bruiser' = '난동꾼'; 'executioner' = '처형자'
  'collab' = '콜라보'; 'melodicheart' = '멜로딕 하트'; 'boyband' = '보이밴드'
  'onemonsterband' = '원 몬스터 밴드'
}

function Resolve-TraitName([string]$rawTrait) {
  if ([string]::IsNullOrWhiteSpace($rawTrait)) { return "" }
  $clean = $rawTrait -replace '^TFT\d+_|^DA_19_|^DA_|^Set\d+_', '' -replace '19$', ''
  $key = ($clean -replace '[^A-Za-z0-9]', '').ToLower()
  if ($TRAIT_KO.ContainsKey($key)) { return $TRAIT_KO[$key] }
  return $clean
}
function Resolve-ChampName([string]$charId) {
  if ([string]::IsNullOrWhiteSpace($charId)) { return "" }
  if ($charId -match 'Seraphine') { return "세라핀" }
  if ($charId -match 'Sona') { return "소나" }
  $raw = $charId.ToLower()
  if ($champNameByKey.ContainsKey($raw)) { return $champNameByKey[$raw] }
  $clean = ($charId -replace '^DA_|^TFT\d+_|^19_|19$|_19_', '').ToLower()
  if ($champNameByKey.ContainsKey($clean)) { return $champNameByKey[$clean] }
  return ($charId -replace '^DA_|^TFT\d+_|19$', '')
}
function Resolve-ItemName([string]$itemId) {
  if ([string]::IsNullOrWhiteSpace($itemId)) { return "" }
  if ($itemNameById.ContainsKey($itemId)) { return $itemNameById[$itemId] }
  $norm = ($itemId -replace '^TFT\d*_Item_(Artifact_)?|^DA_(Item_|Artifact_)?', '' -replace '[^A-Za-z0-9]', '').ToLower()
  if ($itemNameByNorm.ContainsKey($norm)) { return $itemNameByNorm[$norm] }
  return ($itemId -replace '^TFT\d*_Item_(Artifact_)?|^DA_', '')
}

# 기존 누적 상태 불러오기 (새 패치 감지 시 자동 초기화)
$compBuckets = @{}
$itemBuckets = @{}
$levelTotals = @{}
$tierSamples = [ordered]@{
  CHALLENGER=0; GRANDMASTER=0; MASTER=0; DIAMOND=0; EMERALD=0;
  PLATINUM=0; GOLD=0; SILVER=0; BRONZE=0; IRON=0
}
$seenMatches = @{}
$savedGamePatch = ""

if (-not $Reset -and (Test-Path $StatePath)) {
  try {
    $st = [IO.File]::ReadAllText($StatePath, [Text.Encoding]::UTF8) | ConvertFrom-Json
    $savedGamePatch = [string]$st.gamePatch
    foreach ($mid in @($st.seenMatchIds)) { if ($mid) { $seenMatches[$mid] = $true } }
    if ($st.tierSamples) {
      foreach ($p in $st.tierSamples.PSObject.Properties) { $tierSamples[$p.Name] = [int]$p.Value }
    }
    if ($st.levelTotals) {
      foreach ($p in $st.levelTotals.PSObject.Properties) {
        $levelTotals[$p.Name] = @{ games = [int]$p.Value.games; sumPlace = [double]$p.Value.sumPlace }
      }
    }
    if ($st.compBuckets) {
      foreach ($p in $st.compBuckets.PSObject.Properties) {
        $v = $p.Value
        $bt = @{}
        if ($v.byTier) {
          foreach ($tp in $v.byTier.PSObject.Properties) {
            $bt[$tp.Name] = @{ games=[int]$tp.Value.games; sumPlace=[double]$tp.Value.sumPlace; top4Count=[int]$tp.Value.top4Count; winCount=[int]$tp.Value.winCount }
          }
        }
        $us = @{}
        if ($v.unitStats) {
          foreach ($up in $v.unitStats.PSObject.Properties) {
            $imap = @{}
            if ($up.Value.items) { foreach ($ip in $up.Value.items.PSObject.Properties) { $imap[$ip.Name] = [int]$ip.Value } }
            $us[$up.Name] = @{ count=[int]$up.Value.count; items=$imap }
          }
        }
        $compBuckets[$p.Name] = @{ name=[string]$v.name; traits=@($v.traits); byTier=$bt; unitStats=$us; totalGames=[int]$v.totalGames }
      }
    }
    if ($st.itemBuckets) {
      foreach ($p in $st.itemBuckets.PSObject.Properties) {
        $v = $p.Value
        $chMap = @{}
        if ($v.champs) { foreach ($cp in $v.champs.PSObject.Properties) { $chMap[$cp.Name] = [int]$cp.Value } }
        $lvMap = @{}
        if ($v.byLevel) { foreach ($lp in $v.byLevel.PSObject.Properties) { $lvMap[$lp.Name] = [int]$lp.Value } }
        $itemBuckets[$p.Name] = @{ games=[int]$v.games; sumPlace=[double]$v.sumPlace; top4Count=[int]$v.top4Count; winCount=[int]$v.winCount; champs=$chMap; byLevel=$lvMap }
      }
    }
    Write-Host "기존 누적 데이터 로드 완료: $($seenMatches.Count)매치 (패치 $savedGamePatch)" -ForegroundColor Green
  } catch {
    Write-Host "기존 누적 상태 초기화 후 새로 시작합니다." -ForegroundColor Yellow
  }
}

$TIERS = @(
  @{ id = 'CHALLENGER';  label = '챌린저';      apex = $true;  url = 'https://kr.api.riotgames.com/tft/league/v1/challenger' },
  @{ id = 'GRANDMASTER'; label = '그랜드마스터'; apex = $true;  url = 'https://kr.api.riotgames.com/tft/league/v1/grandmaster' },
  @{ id = 'MASTER';      label = '마스터';      apex = $true;  url = 'https://kr.api.riotgames.com/tft/league/v1/master' },
  @{ id = 'DIAMOND';     label = '다이아몬드';   apex = $false; url = 'https://kr.api.riotgames.com/tft/league/v1/entries/DIAMOND/I?queue=RANKED_TFT&page=1' },
  @{ id = 'EMERALD';     label = '에메랄드';     apex = $false; url = 'https://kr.api.riotgames.com/tft/league/v1/entries/EMERALD/I?queue=RANKED_TFT&page=1' },
  @{ id = 'PLATINUM';    label = '플래티넘';     apex = $false; url = 'https://kr.api.riotgames.com/tft/league/v1/entries/PLATINUM/I?queue=RANKED_TFT&page=1' },
  @{ id = 'GOLD';        label = '골드';        apex = $false; url = 'https://kr.api.riotgames.com/tft/league/v1/entries/GOLD/I?queue=RANKED_TFT&page=1' },
  @{ id = 'SILVER';      label = '실버';        apex = $false; url = 'https://kr.api.riotgames.com/tft/league/v1/entries/SILVER/I?queue=RANKED_TFT&page=1' },
  @{ id = 'BRONZE';      label = '브론즈';      apex = $false; url = 'https://kr.api.riotgames.com/tft/league/v1/entries/BRONZE/I?queue=RANKED_TFT&page=1' },
  @{ id = 'IRON';        label = '아이언';      apex = $false; url = 'https://kr.api.riotgames.com/tft/league/v1/entries/IRON/I?queue=RANKED_TFT&page=1' }
)

$newMatchCount = 0
$detectedPatch = $savedGamePatch
$rng = New-Object System.Random

Write-Host "한국 서버 10개 티어 신규 랭크 매치를 누적 수집합니다 (티어당 최대 ${MatchesPerTier}판 추가)..." -ForegroundColor Cyan

foreach ($t in $TIERS) {
  $tid = $t.id
  Write-Host "[$($t.label)] 신규 매치 탐색 중..." -ForegroundColor Cyan

  try {
    $res = Invoke-RiotApi $t.url
    if ($t.apex) {
      $entries = @($res.entries)
    } else {
      $entries = @($res)
      if ($entries.Count -eq 0) {
        $entries = @(Invoke-RiotApi ($t.url -replace 'queue=RANKED_TFT&', ''))
      }
    }
    if ($entries.Count -eq 0) { continue }

    # 매 실행마다 다른 유저를 섞어 샘플링하여 중복 최소화 & 누적 속도 극대화
    $poolSize = [Math]::Min($entries.Count, 80)
    $topSlice = $entries | Select-Object -First $poolSize
    $pickedPlayers = $topSlice | Sort-Object { $rng.Next() } | Select-Object -First 4
    $tierMatchIds = New-Object System.Collections.ArrayList

    foreach ($pl in $pickedPlayers) {
      if ($tierMatchIds.Count -ge $MatchesPerTier) { break }
      $puuid = [string]$pl.puuid
      if ([string]::IsNullOrWhiteSpace($puuid) -and $pl.summonerId) {
        try {
          $summ = Invoke-RiotApi "https://kr.api.riotgames.com/tft/summoner/v1/summoners/$([Uri]::EscapeDataString([string]$pl.summonerId))"
          $puuid = [string]$summ.puuid
        } catch {}
      }
      if ([string]::IsNullOrWhiteSpace($puuid)) { continue }
      try {
        $mids = Invoke-RiotApi "https://asia.api.riotgames.com/tft/match/v1/matches/by-puuid/$([Uri]::EscapeDataString($puuid))/ids?count=5"
        foreach ($mid in $mids) {
          if (-not $seenMatches.ContainsKey($mid) -and $tierMatchIds.Count -lt $MatchesPerTier) {
            $seenMatches[$mid] = $true
            [void]$tierMatchIds.Add($mid)
          }
        }
      } catch {}
    }

    $addedBoards = 0
    foreach ($mid in $tierMatchIds) {
      try {
        $m = Invoke-RiotApi "https://asia.api.riotgames.com/tft/match/v1/matches/$([Uri]::EscapeDataString($mid))"
        if ([int]$m.info.queue_id -ne 1100) { continue }

        # 패치 버전 자동 감지 (새 패치 시작 시 자동 리셋)
        $gv = [string]$m.info.game_version
        if ($gv -match '(\d+\.\d+)') {
          $curPatch = $Matches[1]
          if ([string]::IsNullOrWhiteSpace($detectedPatch)) { $detectedPatch = $curPatch }
          elseif ($curPatch -ne $detectedPatch -and $newMatchCount -eq 0) {
            Write-Host "  새 패치 감지 ($detectedPatch -> $curPatch)! 누적 통계를 새 패치로 초기화합니다." -ForegroundColor Yellow
            $compBuckets.Clear(); $itemBuckets.Clear(); $levelTotals.Clear()
            foreach ($k in @($tierSamples.Keys)) { $tierSamples[$k] = 0 }
            $detectedPatch = $curPatch
          }
        }

        $newMatchCount++
        foreach ($p in $m.info.participants) {
          $placement = [int]$p.placement
          if ($placement -lt 1 -or $placement -gt 8) { continue }
          $addedBoards++

          # 레벨 버킷 집계 (Delta 기대 등수 기준선)
          $lvNum = [Math]::Max(6, [Math]::Min(10, [int]$p.level))
          $lvKey = "L$lvNum"
          if (-not $levelTotals.ContainsKey($lvKey)) { $levelTotals[$lvKey] = @{ games = 0; sumPlace = 0.0 } }
          $levelTotals[$lvKey].games++
          $levelTotals[$lvKey].sumPlace += $placement

          # 전체 아이템 누적 집계 (중복 장착 보드 단위 카운트 + 레벨 버킷 기록)
          foreach ($uAll in @($p.units)) {
            $uChamp = Resolve-ChampName ([string]$uAll.character_id)
            foreach ($inm in @($uAll.itemNames)) {
              $kItem = Resolve-ItemName ([string]$inm)
              if (-not $kItem) { continue }
              if (-not $itemBuckets.ContainsKey($kItem)) {
                $itemBuckets[$kItem] = @{ games = 0; sumPlace = 0.0; top4Count = 0; winCount = 0; champs = @{}; byLevel = @{} }
              }
              $ib = $itemBuckets[$kItem]
              $ib.games++
              $ib.sumPlace += $placement
              if ($placement -le 4) { $ib.top4Count++ }
              if ($placement -eq 1) { $ib.winCount++ }
              if (-not $ib.byLevel.ContainsKey($lvKey)) { $ib.byLevel[$lvKey] = 0 }
              $ib.byLevel[$lvKey]++
              if ($uChamp) {
                if (-not $ib.champs.ContainsKey($uChamp)) { $ib.champs[$uChamp] = 0 }
                $ib.champs[$uChamp]++
              }
            }
          }

          # 메타 조합 누적 집계
          $activeTraits = @($p.traits | Where-Object { [int]$_.tier_current -ge 1 -and ([string]$_.name) -notmatch 'UniqueTrait' } | Sort-Object @{Expression={[int]$_.style}; Descending=$true}, @{Expression={[int]$_.num_units}; Descending=$true})
          $topTraits = @($activeTraits | Select-Object -First 2 | ForEach-Object { Resolve-TraitName ([string]$_.name) } | Where-Object { $_ })
          if ($topTraits.Count -eq 0) { continue }

          $units = @($p.units | Sort-Object @{Expression={@($_.itemNames).Count}; Descending=$true}, @{Expression={[int]$_.rarity}; Descending=$true})
          if ($units.Count -eq 0) { continue }
          $mainUnit = Resolve-ChampName ([string]$units[0].character_id)
          if (-not $mainUnit) { continue }

          $compKey = "$($topTraits[0]) $mainUnit"
          if (-not $compBuckets.ContainsKey($compKey)) {
            $compBuckets[$compKey] = @{ name = $compKey; traits = @($topTraits); byTier = @{}; unitStats = @{}; totalGames = 0 }
          }
          $b = $compBuckets[$compKey]
          $b.totalGames++
          if (-not $b.byTier.ContainsKey($tid)) { $b.byTier[$tid] = @{ games = 0; sumPlace = 0.0; top4Count = 0; winCount = 0 } }
          $ts = $b.byTier[$tid]
          $ts.games++
          $ts.sumPlace += $placement
          if ($placement -le 4) { $ts.top4Count++ }
          if ($placement -eq 1) { $ts.winCount++ }

          foreach ($u in ($units | Where-Object { @($_.itemNames).Count -ge 1 } | Select-Object -First 3)) {
            $uName = Resolve-ChampName ([string]$u.character_id)
            if (-not $uName) { continue }
            if (-not $b.unitStats.ContainsKey($uName)) { $b.unitStats[$uName] = @{ count = 0; items = @{} } }
            $b.unitStats[$uName].count++
            foreach ($inm in @($u.itemNames)) {
              $kItem = Resolve-ItemName ([string]$inm)
              if ($kItem) {
                if (-not $b.unitStats[$uName].items.ContainsKey($kItem)) { $b.unitStats[$uName].items[$kItem] = 0 }
                $b.unitStats[$uName].items[$kItem]++
              }
            }
          }
        }
      } catch {}
    }
    $tierSamples[$tid] = [int]$tierSamples[$tid] + $addedBoards
    Write-Host "  완료: $($t.label) +${addedBoards}보드 (누적 $($tierSamples[$tid])보드)" -ForegroundColor Green
  } catch {
    Write-Host "  건너뜀 ($($t.label)): $($_.Exception.Message)" -ForegroundColor Yellow
  }
}

# 레벨별 실측 기대 등수 계산
$levelAvg = @{}
foreach ($lk in $levelTotals.Keys) {
  $lt = $levelTotals[$lk]
  $levelAvg[$lk] = if ($lt.games -gt 0) { $lt.sumPlace / $lt.games } else { 4.5 }
}

# 아이템별 Place Delta(등수 변화) + 베이지안 보정(m=15) 산출
$PRIOR_M = 15.0
$itemStatsOut = [ordered]@{}
foreach ($kv in $itemBuckets.GetEnumerator()) {
  $v = $kv.Value
  if ($v.games -le 0) { continue }
  $itemAvg = $v.sumPlace / $v.games
  $expSum = 0.0
  $lvCntSum = 0
  foreach ($lk in $v.byLevel.Keys) {
    $cnt = [int]$v.byLevel[$lk]
    $baseAvg = if ($levelAvg.ContainsKey($lk)) { $levelAvg[$lk] } else { 4.5 }
    $expSum += $cnt * $baseAvg
    $lvCntSum += $cnt
  }
  $expectedAvg = if ($lvCntSum -gt 0) { $expSum / $lvCntSum } else { 4.5 }
  $rawDelta = $itemAvg - $expectedAvg
  $bayesianDelta = ($rawDelta * $v.games) / ($v.games + $PRIOR_M)
  $topCh = @($v.champs.GetEnumerator() | Sort-Object Value -Descending | Select-Object -First 3 | ForEach-Object { $_.Key })

  $itemStatsOut[$kv.Key] = [ordered]@{
    games = $v.games
    sumPlace = [Math]::Round($v.sumPlace, 2)
    top4Count = $v.top4Count
    winCount = $v.winCount
    avgPlace = [Math]::Round($itemAvg, 2)
    expectedPlace = [Math]::Round($expectedAvg, 2)
    delta = [Math]::Round($bayesianDelta, 3)
    rawDelta = [Math]::Round($rawDelta, 3)
    topChamps = $topCh
  }
}

# 상위 24개 메타 조합 정리
$finalComps = New-Object System.Collections.ArrayList
$rankedBuckets = $compBuckets.Values | Where-Object { $_.totalGames -ge 3 } | Sort-Object totalGames -Descending | Select-Object -First 24
$cIdx = 0
foreach ($b in $rankedBuckets) {
  $cIdx++
  $topCarries = New-Object System.Collections.ArrayList
  $uList = $b.unitStats.GetEnumerator() | Sort-Object { $_.Value.count } -Descending | Select-Object -First 3
  $uIdx = 0
  foreach ($ue in $uList) {
    $uIdx++
    $topItems = @($ue.Value.items.GetEnumerator() | Sort-Object Value -Descending | Select-Object -First 3 | ForEach-Object { $_.Key })
    [void]$topCarries.Add([ordered]@{
      name = $ue.Key; cost = 4
      role = if ($uIdx -eq 1) { '메인 캐리' } else { '서브 핵심' }
      items = $topItems; alt = ''
    })
  }
  [void]$finalComps.Add([ordered]@{
    id = "kr_live_$cIdx"; name = $b.name; enName = ''; style = '실시간 집계'; difficulty = '보통'
    traits = @($b.traits); levelTiming = '한국 서버 누적 통계 기반'; augments = @()
    buildUpTip = "한국 서버 챌린저~아이언 누적 $($b.totalGames)보드에서 집계된 조합입니다."
    carries = @($topCarries); board = @(); byTier = $b.byTier
  })
}

$totalBoards = ($tierSamples.Values | Measure-Object -Sum).Sum
$nowKst = (Get-Date).ToString("yyyy-MM-dd HH:mm") + " KST"
$utf8NoBom = New-Object Text.UTF8Encoding($false)

# 누적 상태 저장 (seenMatchIds 최근 5000개 유지)
$seenArr = @($seenMatches.Keys | Select-Object -Last 5000)
$statePayload = [ordered]@{
  updatedAt = $nowKst
  gamePatch = $detectedPatch
  totalMatches = $seenArr.Count
  totalBoards = $totalBoards
  seenMatchIds = $seenArr
  tierSamples = $tierSamples
  levelTotals = $levelTotals
  compBuckets = $compBuckets
  itemBuckets = $itemBuckets
}
[IO.File]::WriteAllText($StatePath, ($statePayload | ConvertTo-Json -Depth 10), $utf8NoBom)

if ($finalComps.Count -gt 0) {
  $payload = [ordered]@{
    updatedAt = $nowKst
    source = "riot_api_kr"
    patch = "19.2b"
    gamePatch = $detectedPatch
    totalMatches = $seenArr.Count
    totalBoards = $totalBoards
    tierSamples = $tierSamples
    itemStats = $itemStatsOut
    comps = @($finalComps)
  }
  $jsonText = $payload | ConvertTo-Json -Depth 10
  [IO.File]::WriteAllText($OutJsonPath, $jsonText, $utf8NoBom)
  [IO.File]::WriteAllText($OutJsPath, "/* 한국 서버 누적 Riot API 메타 & 아이템 Delta ($nowKst · 총 ${totalBoards}보드) */`r`nwindow.TFT_LIVE_META = $jsonText;`r`n", $utf8NoBom)
}

Write-Host ""
Write-Host "누적 집계 완료! 신규 +${newMatchCount}매치 | 총 누적 $($seenArr.Count)매치 (${totalBoards}보드) | 아이템 $($itemStatsOut.Count)종 Delta 산출" -ForegroundColor Green
Write-Host "이제 index.html 에서 F5(새로고침) 하세요!" -ForegroundColor Yellow
