[CmdletBinding()]
param(
    [string] $HtmlPath,
    [string] $OutputPath,
    [switch] $SmokeTest
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
$root = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..\..')).Path
$work = Join-Path $root '.work\windows'
if ($SmokeTest -and (!$HtmlPath -or !$OutputPath)) { throw 'Use test.ps1 to build a smoke-test package.' }
if (!$HtmlPath) { $HtmlPath = Join-Path $root 'dist\长郡放学后.html' }
if (!$OutputPath) { $OutputPath = [IO.Path]::ChangeExtension($HtmlPath, '.exe') }
$html = (Resolve-Path -LiteralPath $HtmlPath).Path
$outFile = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($OutputPath)
if ([IO.Path]::GetExtension($outFile) -ne '.exe' -or $outFile -eq $html) { throw 'The output must be a separate .exe file.' }
$null = [IO.Directory]::CreateDirectory($work)
$null = [IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($outFile))
$csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (!(Test-Path -LiteralPath $csc)) { throw 'The .NET Framework 4.x C# compiler was not found.' }

# Reuse only the checksum-pinned package. Read just the files needed to build.
$version = '1.0.2903.40'
$sdk = Join-Path $work "WebView2-$version.nupkg"
$expected = 'EF128016DD1E51C59178C827ED5B8AA3322C57AFA8675D930F8109505542AD74'
if (!(Test-Path -LiteralPath $sdk) -or (Get-FileHash -LiteralPath $sdk -Algorithm SHA256).Hash -ne $expected) {
    $url = "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$version/microsoft.web.webview2.$version.nupkg"
    & curl.exe -fsSL --retry 2 --max-time 100 --output $sdk $url
    if ($LASTEXITCODE -ne 0) { throw 'Cannot fetch Microsoft.Web.WebView2 from NuGet.' }
    if ((Get-FileHash -LiteralPath $sdk -Algorithm SHA256).Hash -ne $expected) { throw 'WebView2 package checksum mismatch.' }
}
$build = Join-Path $work 'Release'
if ($SmokeTest) { $build = Join-Path $work 'Tests' }
$null = [IO.Directory]::CreateDirectory($build)
$core = 'Microsoft.Web.WebView2.Core.dll'
$forms = 'Microsoft.Web.WebView2.WinForms.dll'
$loader = 'WebView2Loader.dll'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive = [IO.Compression.ZipFile]::OpenRead($sdk)
try {
    foreach ($entry in @("lib/net462/$core", "lib/net462/$forms", "runtimes/win-x64/native/$loader", 'LICENSE.txt', 'NOTICE.txt')) {
        $item = $archive.GetEntry($entry)
        [IO.Compression.ZipFileExtensions]::ExtractToFile($item, (Join-Path $build $item.Name), $true)
    }
} finally { $archive.Dispose() }

$asset = Join-Path $build 'Game.gz'
$src = [IO.File]::OpenRead($html)
try {
    $dst = [IO.File]::Create($asset)
    try {
        $compressor = [IO.Compression.GZipStream]::new($dst, [IO.Compression.CompressionLevel]::Optimal)
        try { $src.CopyTo($compressor) } finally { $compressor.Dispose() }
    } finally { $dst.Dispose() }
} finally { $src.Dispose() }

$metadata = Join-Path $build 'Package.cs'
@"
internal static class Package {
    public const string Sdk = "$version";
    public const string Game = "$((Get-FileHash -LiteralPath $html -Algorithm SHA256).Hash)";
    public const string Loader = "$((Get-FileHash -LiteralPath (Join-Path $build $loader) -Algorithm SHA256).Hash)";
    public const string License = "$((Get-FileHash -LiteralPath (Join-Path $build 'LICENSE.txt') -Algorithm SHA256).Hash)";
    public const string Notice = "$((Get-FileHash -LiteralPath (Join-Path $build 'NOTICE.txt') -Algorithm SHA256).Hash)";
}
"@ | Set-Content -LiteralPath $metadata -Encoding Ascii

$iconTool = Join-Path $build 'DrawIcon.exe'
& $csc /nologo /target:exe /r:System.Drawing.dll "/out:$iconTool" (Join-Path $PSScriptRoot 'DrawIcon.cs')
if ($LASTEXITCODE -ne 0) { throw 'Icon tool compilation failed.' }
& $iconTool $build
if ($LASTEXITCODE -ne 0) { throw 'Icon rendering failed.' }

$params = @(
    '/nologo', '/target:winexe', '/platform:x64', '/optimize+', '/codepage:65001',
    '/r:System.Drawing.dll', '/r:System.Windows.Forms.dll', "/out:$outFile",
    "/win32icon:$build\Icon.ico", "/win32manifest:$PSScriptRoot\App.manifest",
    "/r:$build\$core", "/r:$build\$forms",
    "/resource:$asset,Game.gz", "/resource:$build\$core,$core",
    "/resource:$build\$forms,$forms", "/resource:$build\$loader,$loader",
    "/resource:$build\LICENSE.txt,LICENSE.txt", "/resource:$build\NOTICE.txt,NOTICE.txt",
    $metadata, "$PSScriptRoot\Launcher.cs"
)
if ($SmokeTest) { $params += @('/define:SMOKE_TEST', "$PSScriptRoot\Smoke.cs") }
& $csc @params
if ($LASTEXITCODE -ne 0) { throw 'Game launcher compilation failed.' }
$result = Get-Item -LiteralPath $outFile
Write-Host ("{0} ({1:N2} MiB)" -f $result.FullName, ($result.Length / 1MB))
