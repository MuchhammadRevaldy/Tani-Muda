# Rekam ulang klip produksi (deteksi, asisten) dengan akun petani-arif.
# Sandi diketik sendiri oleh pemilik akun dan hanya hidup di proses ini.
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$env:PATH = "$PSScriptRoot\..\remotion\node_modules\@remotion\compositor-win32-x64-msvc;$env:PATH"
$shell = "$env:LOCALAPPDATA\ms-playwright\chromium_headless_shell-1254\chrome-headless-shell-win64\chrome-headless-shell.exe"
if (Test-Path $shell) { $env:CHROMIUM_PATH = $shell }
$aman = Read-Host 'Sandi petani-arif (prod)' -AsSecureString
$env:SANDI_DEMO_PROD = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($aman))
try {
  node rekam.mjs --klip deteksi,asisten
} finally {
  Remove-Item Env:SANDI_DEMO_PROD -ErrorAction SilentlyContinue
}
