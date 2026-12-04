# Builds build\st-michael-watchface.apk from res\ and AndroidManifest.xml.
# Needs: JDK 17 (keytool), Android SDK build-tools 34.0.0 and platforms;android-34.
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

$sdk = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { "$env:LOCALAPPDATA\Android\Sdk" }
$bt = "$sdk\build-tools\34.0.0"
$jar = "$sdk\platforms\android-34\android.jar"

New-Item -ItemType Directory -Force build | Out-Null
Remove-Item build\* -Recurse -Force -ErrorAction SilentlyContinue

& "$bt\aapt2.exe" compile --dir res -o build\res.zip
if ($LASTEXITCODE) { throw 'aapt2 compile failed' }
& "$bt\aapt2.exe" link -o build\unsigned.apk -I $jar --manifest AndroidManifest.xml build\res.zip
if ($LASTEXITCODE) { throw 'aapt2 link failed' }
& "$bt\zipalign.exe" -f 4 build\unsigned.apk build\aligned.apk
if ($LASTEXITCODE) { throw 'zipalign failed' }

# Local signing key for sideloading (not for Play Store uploads).
if (-not (Test-Path signing.keystore)) {
  # keytool prints progress to stderr, so run it through cmd to keep PowerShell from treating that as an error.
  cmd /c "keytool -genkeypair -keystore signing.keystore -storepass android -keypass android -alias watchface -keyalg RSA -keysize 2048 -validity 10000 -dname `"CN=Watch Face`" 2>nul"
  if ($LASTEXITCODE) { throw 'keytool failed' }
}
& "$bt\apksigner.bat" sign --ks signing.keystore --ks-pass pass:android --out build\st-michael-watchface.apk build\aligned.apk
if ($LASTEXITCODE) { throw 'apksigner failed' }
"Built build\st-michael-watchface.apk"
