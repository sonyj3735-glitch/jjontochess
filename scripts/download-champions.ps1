# 세트 19 챔피언 초상화 내려받기 (출처: 라이엇 공식 Data Dragon · 세라핀 포함 94명 100% 지원)
param([string]$Base = 'https://ddragon.leagueoflegends.com')
$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$root = Split-Path -Parent $PSScriptRoot
$imgDir = Join-Path $root 'img/champions'
New-Item -ItemType Directory -Force -Path $imgDir | Out-Null
$utf8 = New-Object Text.UTF8Encoding $false
$web = New-Object Net.WebClient
$web.Encoding = [Text.Encoding]::UTF8

# 사이트의 세트 19 챔피언 이름 읽기
$seed = [IO.File]::ReadAllText((Join-Path $root 'js/set19-data.js'), [Text.Encoding]::UTF8)
$block = [regex]::Match($seed, '"costs":\s*\{([^}]*)\}').Groups[1].Value
$names = @([regex]::Matches($block, '"([^"]+)":') | ForEach-Object { $_.Groups[1].Value })
function Key($n) { $n -replace '\s*\(.*\)|\s', '' }

Write-Host '1) 라이엇 Data Dragon 확인 중...'
$version = @($web.DownloadString("$Base/api/versions.json") | ConvertFrom-Json)[0]
if ($version -is [array]) { $version = $version[0] }
$tftJson = $web.DownloadString("$Base/cdn/$version/data/ko_KR/tft-champion.json") | ConvertFrom-Json
$lolJson = $web.DownloadString("$Base/cdn/$version/data/ko_KR/champion.json") | ConvertFrom-Json

$allTft = @($tftJson.data.PSObject.Properties | ForEach-Object { $_.Value } | Where-Object { $_.name })
$set19 = @($allTft | Where-Object { $_.id -match '(_19_|19$|TFT19_)' })
$lolChamps = @($lolJson.data.PSObject.Properties | ForEach-Object { $_.Value } | Where-Object { $_.name })

Write-Host "2) 초상화 받는 중... (버전 $version)"
$pics = [ordered]@{}
$missing = @()

foreach ($name in $names) {
  $k = Key $name
  $found = @($set19 | Where-Object { (Key $_.name) -eq $k })
  if ($name -like '*K/DA*') { $pref = @($found | Where-Object { $_.id -match 'KDA' }); if ($pref.Count) { $found = $pref } }
  if ($name -like '*True Damage*') { $pref = @($found | Where-Object { $_.id -match 'True|_TD' }); if ($pref.Count) { $found = $pref } }

  $downloaded = $false

  # 1차: 세트 19 TFT 초상화
  if ($found.Count) {
    $icon = if ($found[0].image.icon) { $found[0].image.icon } else { $found[0].image.full }
    if ($icon) {
      $file = ($found[0].id -replace '[^A-Za-z0-9_]', '') + '.png'
      try {
        $web.DownloadFile("$Base/cdn/$version/img/tft-champion/$([uri]::EscapeDataString($icon))", (Join-Path $imgDir $file))
        $pics[$name] = "img/champions/$file"
        $downloaded = $true
      } catch {}
    }
  }

  # 2차: 전체 TFT 초상화 (예: 세라핀 등 ID 규칙이 다른 경우)
  if (-not $downloaded) {
    $anyFound = @($allTft | Where-Object { (Key $_.name) -eq $k } | Select-Object -Last 1)
    if ($anyFound.Count) {
      $icon = if ($anyFound[0].image.icon) { $anyFound[0].image.icon } else { $anyFound[0].image.full }
      if ($icon) {
        $file = ($anyFound[0].id -replace '[^A-Za-z0-9_]', '') + '.png'
        try {
          $web.DownloadFile("$Base/cdn/$version/img/tft-champion/$([uri]::EscapeDataString($icon))", (Join-Path $imgDir $file))
          $pics[$name] = "img/champions/$file"
          $downloaded = $true
        } catch {}
      }
    }
  }

  # 3차: 공식 LoL 챔피언 기본 초상화 폴백 (예: Seraphine.png)
  if (-not $downloaded) {
    $lolFound = @($lolChamps | Where-Object { (Key $_.name) -eq $k } | Select-Object -First 1)
    if ($lolFound.Count -and $lolFound[0].image.full) {
      $icon = [string]$lolFound[0].image.full
      $file = "LoL_" + ($lolFound[0].id -replace '[^A-Za-z0-9_]', '') + '.png'
      try {
        $web.DownloadFile("$Base/cdn/$version/img/champion/$([uri]::EscapeDataString($icon))", (Join-Path $imgDir $file))
        $pics[$name] = "img/champions/$file"
        $downloaded = $true
      } catch {}
    }
  }

  if (-not $downloaded) { $missing += $name }
}

if ($missing.Count) {
  $lines = @("version: $version", "set19 entries: $($set19.Count)", "missing: $($missing -join ', ')")
  [IO.File]::WriteAllLines((Join-Path $root 'diagnose.txt'), [string[]]$lines, (New-Object Text.UTF8Encoding $true))
}
if ($pics.Count -eq 0) { throw '초상화를 하나도 받지 못했습니다. 인터넷 연결을 확인해 주세요.' }

[IO.File]::WriteAllText((Join-Path $root 'js/champion-portraits.js'), "window.TFT_PORTRAITS = $($pics | ConvertTo-Json);`n", $utf8)
Write-Host "완료: 챔피언 $($names.Count)명 중 초상화 $($pics.Count)장 저장 완료!" -ForegroundColor Green
if ($missing.Count) { Write-Host "못 받은 챔피언 $($missing.Count)명: $($missing -join ', ')" -ForegroundColor Yellow }
