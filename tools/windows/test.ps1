[CmdletBinding()]
param([switch] $Game)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..\..')).Path
$dir = Join-Path $root ('.work\windows\Smoke-' + [guid]::NewGuid().ToString('N'))
$null = [IO.Directory]::CreateDirectory($dir)
$html = Join-Path $dir '长郡 test.html'
$exe = [IO.Path]::ChangeExtension($html, '.exe')
$log = Join-Path $dir 'smoke.log'

if ($Game) {
    # Keep the release file byte-for-byte intact, including minification and audio.
    Copy-Item -LiteralPath (Join-Path $root 'dist\长郡放学后.html') -Destination $html
    Write-Host "Game SHA-256 $((Get-FileHash -LiteralPath $html -Algorithm SHA256).Hash)"
} else {
# Exceeds the WebView2 NavigateToString limit. No external script or asset requests.
@'
<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<title>长郡 · 测试</title><canvas width="32" height="24"></canvas>
<script>
const canvas = document.querySelector("canvas");
window.probe = function () {
  const saved = Number(localStorage.getItem("previous") || 0) + 1;
  localStorage.setItem("previous", String(saved));
  const gl = canvas.getContext("webgl2", {preserveDrawingBuffer:true});
  const data = new Uint8Array(4);
  if (gl) {
    gl.clearColor(.25, .5, .75, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.readPixels(12,12,1,1,gl.RGBA,gl.UNSIGNED_BYTE,data);
  }
  return {
    saved, secure:isSecureContext, origin:location.origin, sound:typeof AudioContext !== 'undefined',
    rendered:Math.abs(data[1] - 128) < 2 && data[3] === 255, pixel:[...data],
    size:document.getElementById("long").textContent.trim().length === 3145728
  };
};
window.snapshot = function () {
  canvas.toBlob(png => {
    const a = document.createElement("a");
    a.download = "校园照片.png";
    a.href = URL.createObjectURL(png);
    document.body.appendChild(a);
    a.click();
    a.remove();
  });
};
</script><script id="long" type="text/plain">
'@, ('X' * 3145728), '</script></html>' | Set-Content -LiteralPath $html -Encoding UTF8
}

& (Join-Path $PSScriptRoot 'build.ps1') -HtmlPath $html -OutputPath $exe -SmokeTest
foreach ($run in 1, 2) {
    Write-Host "Launch $run"
    [IO.File]::WriteAllText($log, '')
    $timeout = 30000
    $launch = @{ FilePath = $exe; WindowStyle = 'Hidden'; PassThru = $true }
    if ($Game) {
        $launch.ArgumentList = @('--game', $run)
        $timeout = 150000
    }
    $process = Start-Process @launch
    if (!$process.WaitForExit($timeout)) {
        $process.Kill()
        Get-Content -LiteralPath $log -Encoding UTF8
        throw 'Smoke test timed out.'
    }
    Get-Content -LiteralPath $log -Encoding UTF8
    if ($process.ExitCode -ne 0) { throw 'Launcher smoke test failed.' }
    $marker = '"saved":' + $run
    if ($Game) { $marker = 'PASS game save ' + $run }
    if (!(Select-String -LiteralPath $log -SimpleMatch $marker -Quiet)) { throw 'Progress did not persist.' }
    $page = Join-Path $dir 'TestData\Game\index.html'
    if ((Get-FileHash -LiteralPath $page).Hash -ne (Get-FileHash -LiteralPath $html).Hash) {
        throw 'Extracted HTML differs from the embedded page.'
    }
    if ($run -eq 1) { 'simulate an outdated cached page' | Set-Content -LiteralPath $page }
}
Write-Host 'PASS game update, unpacking and persistent local storage'
if ($Game) { Write-Host "Title images and downloaded photos in $dir\TestData" }
