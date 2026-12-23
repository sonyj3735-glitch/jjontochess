# Riot API TFT 친구 전적 자동 새로고침 (Windows 기본 PowerShell 전용 - 별도 설치 불필요)
param(
  [string]$ApiKey = $env:RIOT_API_KEY
)

[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RootDir = Split-Path -Parent $ScriptDir
$RosterPath = Join-Path $RootDir "data\friends-roster.json"
$OutJsonPath = Join-Path $RootDir "data\friends.json"
$OutJsPath = Join-Path $RootDir "js\friends-live.js"

if ([string]::IsNullOrWhiteSpace($ApiKey)) {
  Write-Host "Riot 개발자 포털(https://developer.riotgames.com/)에서 발급받은 API 키를 복사하세요." -ForegroundColor Cyan
  Write-Host "팁: 웹사이트에서 'COPY' 버튼을 눌러 복사한 뒤, 여기서는 그냥 엔터(Enter)만 눌러도 자동 입력됩니다!" -ForegroundColor Yellow
  Write-Host "(예: RGAPI-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx)" -ForegroundColor DarkGray
  $ApiKey = Read-Host "RIOT_API_KEY (복사했으면 그냥 엔터)"
}

# 직접 입력이 비어 있으면 클립보드에서 자동 읽기
if ([string]::IsNullOrWhiteSpace($ApiKey)) {
  try {
    $clip = (Get-Clipboard -Raw)
    if ($clip -and $clip.Trim() -match '^RGAPI-') {
      $ApiKey = $clip.Trim()
      Write-Host "클립보드에서 API 키를 자동으로 가져왔습니다!" -ForegroundColor Green
    }
  } catch {}
}

# 공백, 따옴표, 보이지 않는 제어문자 제거
$ApiKey = ($ApiKey -replace '[\s"'']', '').Trim()

if ([string]::IsNullOrWhiteSpace($ApiKey)) {
  Write-Host "API 키가 입력되지 않아 종료합니다." -ForegroundColor Red
  exit 1
}

# 마스킹 미리보기 (붙여넣기가 제대로 됐는지 바로 확인 가능)
if ($ApiKey.Length -ge 14) {
  $masked = $ApiKey.Substring(0, 10) + "..." + $ApiKey.Substring($ApiKey.Length - 4)
} else {
  $masked = $ApiKey
}
Write-Host "입력된 키 확인: $masked (길이: $($ApiKey.Length)자)" -ForegroundColor DarkGray

if ($ApiKey -notmatch '^RGAPI-[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$') {
  Write-Host ""
  Write-Host "[오류] API 키 형식이 올바르지 않습니다!" -ForegroundColor Red
  Write-Host "정확한 형식: RGAPI-8자리-4자리-4자리-4자리-12자리 (총 42자)" -ForegroundColor Yellow
  Write-Host "현재 길이: $($ApiKey.Length)자 -> 복사/붙여넣기 중 일부가 잘렸거나 다른 텍스트가 들어갔을 수 있습니다." -ForegroundColor Yellow
  Write-Host "Riot 개발자 포털에서 'REGENERATE API KEY' -> 'COPY' 버튼을 누른 뒤 다시 실행해 주세요." -ForegroundColor Cyan
  exit 1
}

if (-not (Test-Path $RosterPath)) {
  Write-Host "친구 목록 파일이 없습니다: $RosterPath" -ForegroundColor Red
  exit 1
}

$rosterJson = [System.IO.File]::ReadAllText($RosterPath, [System.Text.Encoding]::UTF8) | ConvertFrom-Json
$friends = $rosterJson.friends
$headers = @{ "X-Riot-Token" = $ApiKey }
$matchCache = @{}

function Invoke-RiotApi {
  param([string]$Url)
  $maxRetry = 3
  for ($attempt = 1; $attempt -le $maxRetry; $attempt++) {
    try {
      Start-Sleep -Milliseconds 120
      return Invoke-RestMethod -Uri $Url -Headers $headers -Method Get -TimeoutSec 20
    } catch {
      $resp = $_.Exception.Response
      if ($resp -and [int]$resp.StatusCode -eq 429) {
        $waitSec = 10
        $retryHeader = $resp.Headers["Retry-After"]
        if ($retryHeader) {
          [int]::TryParse($retryHeader, [ref]$waitSec) | Out-Null
        }
        $waitSec = [Math]::Max(2, [Math]::Min($waitSec + 1, 130))
        Write-Host "  요청 제한(429) 도달 -> ${waitSec}초 대기 후 재시도..." -ForegroundColor Yellow
        Start-Sleep -Seconds $waitSec
        continue
      }
      throw $_
    }
  }
  throw "재시도 횟수 초과: $Url"
}

$results = New-Object System.Collections.ArrayList
$total = $friends.Count
$idx = 0

# 사전 테스트: 키가 만료/잘못됐으면 10명 다 실패하기 전에 즉시 알려주고 기존 파일 보호
$testFriend = $friends[0]
$testName = [System.Uri]::EscapeDataString([string]$testFriend.riotId)
$testTag = [System.Uri]::EscapeDataString([string]$testFriend.tag)
Write-Host "API 키 유효성 확인 중..." -ForegroundColor DarkGray
try {
  $null = Invoke-RiotApi "https://asia.api.riotgames.com/riot/account/v1/accounts/by-riot-id/$testName/$testTag"
  Write-Host "API 키 확인 완료! 10명 전적 조회를 시작합니다." -ForegroundColor Green
  Write-Host ""
} catch {
  $resp = $_.Exception.Response
  $code = if ($resp) { [int]$resp.StatusCode } else { 0 }
  if ($code -eq 401 -or $code -eq 403) {
    Write-Host ""
    Write-Host "[오류 $code] Riot 서버가 API 키를 거부했습니다 (권한 없음 / 만료)." -ForegroundColor Red
    Write-Host "확인할 것:" -ForegroundColor Yellow
    Write-Host "  1. Riot 개발자 포털(https://developer.riotgames.com/) 로그인" -ForegroundColor White
    Write-Host "  2. 대시보드 하단 'REGENERATE API KEY' 버튼을 눌러 새 키 발급 (24시간마다 만료됩니다!)" -ForegroundColor White
    Write-Host "  3. 새 키 옆의 'COPY' 버튼으로 복사한 뒤, 이 배치파일을 다시 실행해서 그냥 엔터만 누르기" -ForegroundColor White
    Write-Host "  4. '로봇이 아닙니다' 확인 또는 키가 빨간색(만료) 표시인지 확인" -ForegroundColor White
    Write-Host "  ※ 기존 파일은 덮어쓰지 않고 안전하게 보존했습니다." -ForegroundColor DarkGray
    exit 1
  }
}

foreach ($f in $friends) {
  $idx++
  $riotId = [string]$f.riotId
  $tag = [string]$f.tag
  $displayName = [string]$f.name
  Write-Host "[$idx/$total] ${riotId}#${tag} 조회 중..." -ForegroundColor Cyan

  try {
    $encName = [System.Uri]::EscapeDataString($riotId)
    $encTag = [System.Uri]::EscapeDataString($tag)
    $acct = Invoke-RiotApi "https://asia.api.riotgames.com/riot/account/v1/accounts/by-riot-id/$encName/$encTag"
    $puuid = [string]$acct.puuid

    $encPuuid = [System.Uri]::EscapeDataString($puuid)
    $leagues = $null
    # 최신 Riot API는 /tft/league/v1/by-puuid/{puuid} 지원 (구버전 호환 폴백 포함)
    try {
      $leagues = Invoke-RiotApi "https://kr.api.riotgames.com/tft/league/v1/by-puuid/$encPuuid"
    } catch {
      try {
        $leagues = Invoke-RiotApi "https://kr.api.riotgames.com/tft/league/v1/entries/by-puuid/$encPuuid"
      } catch {
        $summoner = Invoke-RiotApi "https://kr.api.riotgames.com/tft/summoner/v1/summoners/by-puuid/$encPuuid"
        if ($summoner.id) {
          $summonerId = [string]$summoner.id
          $leagues = Invoke-RiotApi "https://kr.api.riotgames.com/tft/league/v1/entries/by-summoner/$summonerId"
        }
      }
    }
    $ranked = $null
    if ($leagues) {
      foreach ($entry in $leagues) {
        if ($entry.queueType -eq "RANKED_TFT") {
          $ranked = $entry
          break
        }
      }
    }

    $tier = "UNRANKED"
    $division = ""
    $lp = 0
    $wins = 0
    $losses = 0
    if ($ranked) {
      $tier = [string]$ranked.tier
      if ($tier -in @("MASTER", "GRANDMASTER", "CHALLENGER")) {
        $division = ""
      } else {
        $division = [string]$ranked.rank
      }
      $lp = [int]$ranked.leaguePoints
      $wins = [int]$ranked.wins
      $losses = [int]$ranked.losses
    }

    # 최근 20게임 중 19시즌 솔로 랭크(queue_id 1100, tft_set_number 19) 최대 10판만 조회
    $matchIds = Invoke-RiotApi "https://asia.api.riotgames.com/tft/match/v1/matches/by-puuid/$encPuuid/ids?count=20"
    $rankedRecent = New-Object System.Collections.ArrayList
    $recentBoards = New-Object System.Collections.ArrayList
    $traitCount = @{}
    $itemCount = @{}
    $lastUnits = @()

    foreach ($mid in $matchIds) {
      if ($rankedRecent.Count -ge 10) { break }
      try {
        if ($matchCache.ContainsKey($mid)) {
          $m = $matchCache[$mid]
        } else {
          $m = Invoke-RiotApi "https://asia.api.riotgames.com/tft/match/v1/matches/$([System.Uri]::EscapeDataString($mid))"
          $matchCache[$mid] = $m
        }
        if ([int]$m.info.queue_id -ne 1100 -or [int]$m.info.tft_set_number -ne 19) { continue }
        $me = $null
        foreach ($p in $m.info.participants) {
          if ($p.puuid -eq $puuid) { $me = $p; break }
        }
        if ($me -and $me.placement) {
          $pl = [int]$me.placement
          [void]$rankedRecent.Add($pl)
          foreach ($tr in $me.traits) {
            if ([int]$tr.tier_current -ge 1 -and ([string]$tr.name) -notmatch 'UniqueTrait') {
              $tname = ([string]$tr.name) -replace '^DA_19_|^DA_|^TFT\d+_|^Set\d+_', '' -replace '19$', ''
              if ($tname) {
                if ($traitCount.ContainsKey($tname)) { $traitCount[$tname] = $traitCount[$tname] + 1 }
                else { $traitCount[$tname] = 1 }
              }
            }
          }
          if ($me.units) {
            $bNames = @($me.units | Where-Object { $_.character_id } | ForEach-Object { [string]$_.character_id })
            if ($bNames.Count -gt 0) { [void]$recentBoards.Add($bNames) }
            if ($lastUnits.Count -eq 0) {
              $uList = New-Object System.Collections.ArrayList
              foreach ($u in ($me.units | Sort-Object -Property rarity)) {
                if ($u.character_id) {
                  $uItems = @()
                  if ($u.itemNames) {
                    $uItems = @($u.itemNames | ForEach-Object { [string]$_ } | Where-Object { $_ -and $_ -notmatch 'Tactician|Assist' } | Select-Object -First 3)
                  }
                  $uStars = if ($u.tier) { [int]$u.tier } else { 1 }
                  [void]$uList.Add([ordered]@{
                    name = [string]$u.character_id
                    stars = $uStars
                    items = $uItems
                  })
                }
              }
              $lastUnits = @($uList)
            }
            foreach ($u in $me.units) {
              if ($u.itemNames) {
                foreach ($itId in $u.itemNames) {
                  $k = [string]$itId
                  if ($k -and $k -notmatch 'Emblem|Tactician|Assist') {
                    if ($itemCount.ContainsKey($k)) { $itemCount[$k] = $itemCount[$k] + 1 } else { $itemCount[$k] = 1 }
                  }
                }
              }
            }
          }
        }
      } catch {
        Write-Host "  매치 조회 생략 ($mid): $($_.Exception.Message)" -ForegroundColor DarkGray
      }
    }

    if ($rankedRecent.Count -eq 0) {
      $obj = [ordered]@{
        id = [string]$f.id; name = $displayName; riotId = $riotId; tag = $tag
        tier = "UNRANKED"; division = ""; lp = 0; games = 0; wins = 0; losses = 0
        top4Rate = 0; winRate = 0; avgPlace = 0; favoriteComp = ""
        mainItems = @(); lastUnits = @(); recentBoards = @(); recent = @()
        noSet19Ranked = $true
        memo = "19시즌 랭크 게임 전적이 없습니다"
        fetchedOk = $true
      }
      [void]$results.Add($obj)
      Write-Host "  완료: 19시즌 랭크 게임 전적 없음" -ForegroundColor DarkYellow
      continue
    }

    $totalGames = $wins + $losses
    $top4Cnt = ($rankedRecent | Where-Object { $_ -le 4 }).Count
    $winCnt = ($rankedRecent | Where-Object { $_ -eq 1 }).Count
    $sumPl = ($rankedRecent | Measure-Object -Sum).Sum
    $top4Rate = [Math]::Round(($top4Cnt / $rankedRecent.Count) * 100, 1)
    $winRate = [Math]::Round(($winCnt / $rankedRecent.Count) * 100, 1)
    $avgPlace = [Math]::Round($sumPl / $rankedRecent.Count, 2)

    $favTrait = ""
    if ($traitCount.Count -gt 0) {
      $topTrait = $traitCount.GetEnumerator() | Sort-Object Value -Descending | Select-Object -First 1
      $favTrait = [string]$topTrait.Key
    }

    $topItems = @()
    if ($itemCount.Count -gt 0) {
      $topItems = @($itemCount.GetEnumerator() | Sort-Object Value -Descending | Select-Object -First 3 | ForEach-Object { [string]$_.Key })
    }

    $obj = [ordered]@{
      id = [string]$f.id
      name = $displayName
      riotId = $riotId
      tag = $tag
      tier = $tier
      division = $division
      lp = $lp
      games = if ($totalGames -gt 0) { $totalGames } else { $rankedRecent.Count }
      wins = $wins
      losses = $losses
      top4Rate = $top4Rate
      winRate = $winRate
      avgPlace = $avgPlace
      favoriteComp = $favTrait
      mainItems = $topItems
      lastUnits = $lastUnits
      recentBoards = @($recentBoards)
      recent = @($rankedRecent)
      noSet19Ranked = $false
      memo = "19시즌 랭크 게임 기준 (최근 $($rankedRecent.Count)판 집계)"
      fetchedOk = $true
    }
    [void]$results.Add($obj)
    Write-Host "  완료: $tier $division ${lp}LP | 최근 평균 $avgPlace 위 | TOP4 ${top4Rate}%" -ForegroundColor Green
  } catch {
    $statusMsg = $_.Exception.Message
    Write-Host "  실패 (${riotId}#${tag}): $statusMsg" -ForegroundColor Red
    $obj = [ordered]@{
      id = [string]$f.id
      name = $displayName
      riotId = $riotId
      tag = $tag
      tier = "UNRANKED"
      division = ""
      lp = 0
      games = 0
      wins = 0
      losses = 0
      top4Rate = 0
      winRate = 0
      avgPlace = 0
      favoriteComp = ""
      mainItems = @()
      recent = @()
      memo = "조회 실패: API 키 또는 닉네임을 확인하세요"
      fetchedOk = $false
    }
    [void]$results.Add($obj)
  }
}

$okCount = ($results | Where-Object { $_.fetchedOk }).Count
if ($okCount -eq 0) {
  Write-Host ""
  Write-Host "조회 성공한 친구가 없어 기존 파일을 덮어쓰지 않았습니다. (0 / $total 명 성공)" -ForegroundColor Red
  exit 1
}

$nowKst = (Get-Date).ToString("yyyy-MM-dd HH:mm") + " KST"
$payload = [ordered]@{
  updatedAt = $nowKst
  source = "riot_api"
  friends = @($results)
}
$jsonText = $payload | ConvertTo-Json -Depth 8
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

[System.IO.File]::WriteAllText($OutJsonPath, $jsonText, $utf8NoBom)
$jsText = "/* Riot API 자동 갱신 데이터 ($nowKst) */`r`nwindow.TFT_LIVE_FRIENDS = $jsonText;`r`n"
[System.IO.File]::WriteAllText($OutJsPath, $jsText, $utf8NoBom)

Write-Host ""
Write-Host "업데이트 완료! ($okCount / $total 명 성공)" -ForegroundColor Green
Write-Host "저장됨: data\friends.json, js\friends-live.js" -ForegroundColor DarkGray
Write-Host "이제 index.html 을 새로고침(F5) 하면 최신 전적이 반영됩니다!" -ForegroundColor Yellow
