$ErrorActionPreference = 'Stop'
$source = $PSScriptRoot
$dest = Join-Path $env:LOCALAPPDATA 'Programs\Shitsy'
if ([IO.Path]::GetFullPath($source).TrimEnd('\') -ne [IO.Path]::GetFullPath($dest).TrimEnd('\')) {
  if (Test-Path $dest) { throw "Installation already exists at $dest. Close Shitsy and move that folder aside before installing this version." }
  New-Item -ItemType Directory -Path $dest -Force | Out-Null
  try { Get-ChildItem -LiteralPath $source -Force | Copy-Item -Destination $dest -Recurse -Force } catch { Remove-Item -LiteralPath $dest -Recurse -Force; throw }
}
$menu = Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs\Shitsy.lnk'
$shell = New-Object -ComObject WScript.Shell
$shortcut = $shell.CreateShortcut($menu)
$shortcut.TargetPath = Join-Path $dest 'Shitsy.exe'
$shortcut.WorkingDirectory = $dest
$shortcut.Save()
Write-Host "Installed Shitsy. Open it from the Start Menu."
