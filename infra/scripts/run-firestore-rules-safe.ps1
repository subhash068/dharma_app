$ErrorActionPreference = 'Stop'

function Write-Skip([string]$Reason) {
  Write-Host "[rules:test:skip] $Reason"
  exit 0
}

function Get-JavaMajor([string]$JavaExe) {
  $raw = cmd /c "`"$JavaExe`" -version 2>&1" | Out-String
  if ($raw -match 'version\s+"(?<v>\d+)') {
    return [int]$Matches['v']
  }
  return 0
}

function Assert-Loopback {
  try {
    $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Parse('127.0.0.1'), 0)
    $listener.Start()
    $port = ([System.Net.IPEndPoint]$listener.LocalEndpoint).Port

    $client = [System.Net.Sockets.TcpClient]::new()
    $client.Connect('127.0.0.1', $port)
    $accepted = $listener.AcceptTcpClient()

    $accepted.Close()
    $client.Close()
    $listener.Stop()
    return $true
  }
  catch {
    return $false
  }
}

function Run-Emulator([string]$Runner, [string]$InfraRoot) {
  Push-Location $InfraRoot
  try {
    if ($Runner -eq 'firebase') {
      $output = & firebase emulators:exec --project demo-roots-learning --only firestore "npm.cmd run test" 2>&1
      $code = $LASTEXITCODE
    }
    else {
      $output = & npx.cmd -y firebase-tools emulators:exec --project demo-roots-learning --only firestore "npm.cmd run test" 2>&1
      $code = $LASTEXITCODE
    }

    $text = ($output | Out-String)
    Write-Host $text

    if ($code -eq 0) {
      return 0
    }

    if (
      $text -match 'no longer supports Java version before 21' -or
      $text -match 'Unable to establish loopback connection' -or
      $text -match 'Invalid argument: connect' -or
      $text -match 'ENOSPC' -or
      $text -match 'no space left on device'
    ) {
      Write-Skip 'Emulator runtime prerequisite failed (java/network/disk).'
    }

    return $code
  }
  finally {
    Pop-Location
  }
}

$infraRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path

$localJavaHome = Join-Path $repoRoot '.tools\java-21'
if (Test-Path (Join-Path $localJavaHome 'bin\java.exe')) {
  $env:JAVA_HOME = $localJavaHome
  $env:Path = "$($env:JAVA_HOME)\bin;$($env:Path)"
}

$java = Get-Command java -ErrorAction SilentlyContinue
if (-not $java) {
  Write-Skip 'Java not found. Install Java 21+ or provide .tools/java-21.'
}

$major = Get-JavaMajor $java.Source
if ($major -lt 21) {
  Write-Skip "Java 21+ required. Current detected major: $major"
}

$homeRoot = [System.IO.Path]::GetPathRoot($env:USERPROFILE)
$driveName = $homeRoot.TrimEnd('\\').TrimEnd(':')
$drive = Get-PSDrive -Name $driveName -ErrorAction SilentlyContinue
if ($drive) {
  $freeGb = [math]::Round($drive.Free / 1GB, 2)
  if ($freeGb -lt 2) {
    Write-Skip "Low disk space on $homeRoot ($freeGb GB free). Need >= 2 GB."
  }
}

if (-not (Assert-Loopback)) {
  Write-Skip 'Loopback connectivity check failed on 127.0.0.1.'
}

$hasFirebase = Get-Command firebase -ErrorAction SilentlyContinue
$hasNpx = Get-Command npx.cmd -ErrorAction SilentlyContinue

if ($hasFirebase) {
  $result = Run-Emulator 'firebase' $infraRoot
  exit $result
}

if ($hasNpx) {
  $result = Run-Emulator 'npx' $infraRoot
  exit $result
}

Write-Skip 'Neither firebase CLI nor npx is available.'
