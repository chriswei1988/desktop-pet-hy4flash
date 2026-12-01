# Cat-ear desktop pet - autostart manager
# Usage:
#   powershell -ExecutionPolicy Bypass -File setup-autostart.ps1 -Enable
#   powershell -ExecutionPolicy Bypass -File setup-autostart.ps1 -Disable
#   powershell -ExecutionPolicy Bypass -File setup-autostart.ps1 -Status

param(
  [switch]$Enable,
  [switch]$Disable,
  [switch]$Status
)

$appDir = $PSScriptRoot
$startupDir = [Environment]::GetFolderPath('Startup')
$shortcutPath = Join-Path $startupDir 'CatEarPet.lnk'
$targetScript = Join-Path $appDir 'start-pet.vbs'

function Get-Status {
  if (Test-Path $shortcutPath) {
    Write-Host "Autostart: enabled" -ForegroundColor Green
    Write-Host "Shortcut: $shortcutPath"
  } else {
    Write-Host "Autostart: disabled" -ForegroundColor Yellow
  }
}

if ($Enable) {
  $WshShell = New-Object -ComObject WScript.Shell
  $shortcut = $WshShell.CreateShortcut($shortcutPath)
  $shortcut.TargetPath = $targetScript
  $shortcut.WorkingDirectory = $appDir
  $shortcut.Description = 'Cat-ear desktop pet autostart'
  $shortcut.WindowStyle = 7
  $shortcut.Save()
  Write-Host "Autostart enabled" -ForegroundColor Green
  Get-Status
} elseif ($Disable) {
  if (Test-Path $shortcutPath) {
    Remove-Item $shortcutPath -Force
    Write-Host "Autostart disabled" -ForegroundColor Green
  } else {
    Write-Host "Autostart was not enabled" -ForegroundColor Yellow
  }
  Get-Status
} else {
  Get-Status
}
