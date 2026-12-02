# Apple-inloggningen för det som saknar officiellt API (New App, App Privacy, DSA) – en gång i månaden ungefär (när
# Apple släpper sessionen). Inget sparas utom sessionen, som fastlane lägger i
# %USERPROFILE%\.fastlane\spaceship\<apple-id>\cookie – och, om Carl väljer det, lösenordet krypterat med Windows
# DPAPI (bara hans Windows-konto på den här datorn kan läsa det) i %USERPROFILE%\.secrets\apple-losen.dpapi.
# Tvåstegskoden från iPhonen går inte att automatisera: den skrivs alltid här.
#   PowerShell:  & D:\GamesProjects\mobilfabriken\app\tools\apple-inloggning.ps1
#   Från skillen /apple-inloggning (Claude öppnar fönstret):  ... apple-inloggning.ps1 -Direkt
#     -Direkt = Apple-ID:t ur .secrets\apple-id.txt utan fråga, sparat lösenord används, fönstret stängs när det är klart
#   -Tyst   = Claude kör det själv i bakgrunden (Carl 12-02: «det blir aldrig tvåstegskod, du kan bara köra med
#             mejlen»): kräver sparat lösenord, frågar aldrig något, skriver inte ut fastlanes svar (det innehåller
#             sessionen). Slutkod 0 = inloggad, 2 = inget sparat lösenord, 3 = Apple ville ha en kod, 1 = fel.
param([switch]$Direkt, [switch]$Tyst)
if ($Tyst) {
  $sec = Join-Path $env:USERPROFILE '.secrets'
  $id = (Get-Content (Join-Path $sec 'apple-id.txt') -Raw -ErrorAction SilentlyContinue)
  $lf = Join-Path $sec 'apple-losen.dpapi'
  if (-not $id -or -not (Test-Path $lf)) { Write-Output 'INGET_SPARAT_LOSENORD'; exit 2 }
  $id = $id.Trim()
  $ss = (Get-Content $lf -Raw).Trim() | ConvertTo-SecureString
  $env:FASTLANE_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($ss))
  $env:Path = "C:\Ruby33-x64\bin;$env:Path"
  $env:FASTLANE_DISABLE_COLORS = '1'
  # stdin tomt: frågar Apple ändå efter en kod avbryts fastlane i stället för att vänta
  $ut = '' | & fastlane spaceauth -u $id 2>&1 | Out-String
  $kod = $LASTEXITCODE
  Remove-Item Env:FASTLANE_PASSWORD -ErrorAction SilentlyContinue
  if ($kod -eq 0) { Write-Output 'INLOGGAD'; exit 0 }
  if ($ut -match 'verification code|two-factor|2FA|security code') { Write-Output 'APPLE_VILL_HA_KOD'; exit 3 }
  if ($ut -match 'Invalid username and password|incorrect') { Remove-Item $lf -ErrorAction SilentlyContinue; Write-Output 'FEL_LOSENORD_BORTTAGET'; exit 1 }
  Write-Output 'INLOGGNINGEN_MISSLYCKADES'; exit 1
}
$env:Path = "C:\Ruby33-x64\bin;$env:Path"
$sec = Join-Path $env:USERPROFILE '.secrets'
$fil = Join-Path $sec 'apple-id.txt'
$losenFil = Join-Path $sec 'apple-losen.dpapi'
$id = if (Test-Path $fil) { (Get-Content $fil -Raw).Trim() } else { '' }
if (-not $Direkt -or -not $id) {
  $svar = Read-Host "Apple-ID (e-post) for App Store Connect [$id]"
  if ($svar) { $id = $svar.Trim() }
}
if (-not $id) { Write-Host 'Inget Apple-ID angivet.'; exit 1 }
Set-Content -Path $fil -Value $id -NoNewline

# lösenordet: sparat (DPAPI) eller skrivs nu – och kan sparas till nästa gång
$sparat = $false
if (Test-Path $losenFil) {
  try {
    $ss = (Get-Content $losenFil -Raw).Trim() | ConvertTo-SecureString
    $env:FASTLANE_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($ss))
    $sparat = $true
  } catch { Remove-Item $losenFil -ErrorAction SilentlyContinue }
}
if (-not $sparat) {
  $ss = Read-Host "Losenord for $id" -AsSecureString
  $env:FASTLANE_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($ss))
  $spara = Read-Host 'Spara losenordet krypterat pa den har datorn, sa att du bara behover skriva koden nasta gang? (j/n)'
  if ($spara -match '^[jJyY]') { $ss | ConvertFrom-SecureString | Set-Content $losenFil; Write-Host 'Sparat (krypterat for ditt Windows-konto).' }
}

Write-Host "Loggar in som $id - skriv koden fran din iPhone nar den fragar."
fastlane spaceauth -u $id
$ok = $LASTEXITCODE -eq 0
Remove-Item Env:FASTLANE_PASSWORD -ErrorAction SilentlyContinue
if ($ok) {
  Write-Host "`nKlart. Sessionen ligger i $env:USERPROFILE\.fastlane\spaceship\$id\ - Claude fortsatter sjalv."
  if ($Direkt) { Start-Sleep -Seconds 4; exit 0 }
} else {
  # ett sparat lösenord som inte fungerar tas bort, så att det inte provas igen (kontot kan låsas)
  if ($sparat) { Remove-Item $losenFil -ErrorAction SilentlyContinue; Write-Host "`nDet sparade losenordet fungerade inte och ar borttaget." }
  Write-Host "`nInloggningen gick inte igenom. Kor skriptet igen."
  if ($Direkt) { Read-Host 'Tryck Enter for att stanga' | Out-Null }
  exit 1
}
