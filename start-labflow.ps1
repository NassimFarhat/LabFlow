param(
    [switch]$NoCache
)

$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest
Set-Location $PSScriptRoot

function Invoke-DockerCommand {
    param(
        [Parameter(Mandatory = $true)]
        [string[]]$Arguments,
        [Parameter(Mandatory = $true)]
        [string]$ErrorMessage
    )

    & docker @Arguments
    if ($LASTEXITCODE -ne 0) {
        throw $ErrorMessage
    }
}

function Test-PublicNpmLockfiles {
    $lockfiles = @(
        (Join-Path $PSScriptRoot "labflow-api\package-lock.json")
        (Join-Path $PSScriptRoot "labflow-web\package-lock.json")
    )

    foreach ($lockfile in $lockfiles) {
        if (-not (Test-Path $lockfile)) {
            throw "Fichier introuvable : $lockfile"
        }

        $content = Get-Content -Path $lockfile -Raw
        if ($content -match "applied-caas-gateway|internal\.api\.openai\.org") {
            throw "Le lockfile $lockfile contient un registre npm invalide. Regenerer les package-lock.json avec le registre public npmjs.org."
        }

        if ($content -notmatch '"resolved"\s*:\s*"https://registry\.npmjs\.org/') {
            throw "Le lockfile $lockfile ne contient pas les URLs du registre npm public."
        }
    }
}

if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "Le fichier .env a ete cree depuis .env.example." -ForegroundColor Yellow
}

Write-Host "Verification des package-lock.json..." -ForegroundColor Cyan
Test-PublicNpmLockfiles
Write-Host "Les lockfiles utilisent uniquement registry.npmjs.org." -ForegroundColor Green

Write-Host "Verification de Docker Desktop..." -ForegroundColor Cyan
& docker info *> $null
if ($LASTEXITCODE -ne 0) {
    $dockerDesktop = Join-Path $Env:ProgramFiles "Docker\Docker\Docker Desktop.exe"
    if (-not (Test-Path $dockerDesktop)) {
        throw "Docker Desktop est introuvable."
    }

    Start-Process $dockerDesktop
    $dockerReady = $false
    for ($attempt = 1; $attempt -le 90; $attempt++) {
        Start-Sleep -Seconds 2
        & docker info *> $null
        if ($LASTEXITCODE -eq 0) {
            $dockerReady = $true
            break
        }
    }

    if (-not $dockerReady) {
        throw "Le moteur Docker Desktop n'a pas demarre dans le delai attendu."
    }
}

Write-Host "Verification de l'acces au registre npm public depuis Docker..." -ForegroundColor Cyan
Invoke-DockerCommand -Arguments @(
    "run", "--rm", "node:22.22.3-bookworm-slim",
    "node", "-e",
    "fetch('https://registry.npmjs.org/@nestjs/core').then(r=>{console.log('registry.npmjs.org:',r.status);if(!r.ok)process.exit(1)}).catch(e=>{console.error(e.message);process.exit(1)})"
) -ErrorMessage "Docker ne peut pas acceder a registry.npmjs.org. Verifiez DNS, proxy ou pare-feu Docker Desktop."

$env:COMPOSE_PARALLEL_LIMIT = "1"
$env:DOCKER_BUILDKIT = "1"

Write-Host "Arret des anciens conteneurs..." -ForegroundColor Cyan
Invoke-DockerCommand -Arguments @("compose", "down", "--remove-orphans") -ErrorMessage "docker compose down a echoue."

$apiBuildArgs = @("compose", "--parallel", "1", "--progress", "plain", "build")
if ($NoCache) { $apiBuildArgs += "--no-cache" }
$apiBuildArgs += "api"

Write-Host "Construction sequentielle de l'API..." -ForegroundColor Cyan
Invoke-DockerCommand -Arguments $apiBuildArgs -ErrorMessage "La construction de l'image API a echoue."

$webBuildArgs = @("compose", "--parallel", "1", "--progress", "plain", "build")
if ($NoCache) { $webBuildArgs += "--no-cache" }
$webBuildArgs += "web"

Write-Host "Construction sequentielle du frontend..." -ForegroundColor Cyan
Invoke-DockerCommand -Arguments $webBuildArgs -ErrorMessage "La construction de l'image Web a echoue."

Write-Host "Demarrage de PostgreSQL..." -ForegroundColor Cyan
Invoke-DockerCommand -Arguments @("compose", "up", "-d", "postgres") -ErrorMessage "Le demarrage de PostgreSQL a echoue."

Write-Host "Demarrage de l'API..." -ForegroundColor Cyan
Invoke-DockerCommand -Arguments @("compose", "up", "-d", "api") -ErrorMessage "Le demarrage de l'API a echoue."

Write-Host "Attente de l'API..." -ForegroundColor Cyan
$apiReady = $false
for ($attempt = 1; $attempt -le 90; $attempt++) {
    try {
        $health = Invoke-RestMethod "http://localhost:3000/api/health" -TimeoutSec 3
        if ($health.status -eq "ok") {
            $apiReady = $true
            break
        }
    }
    catch {
        Start-Sleep -Seconds 2
    }
}

if (-not $apiReady) {
    & docker compose ps
    & docker compose logs --tail=200 postgres api
    throw "L'API LabFlow n'est pas devenue operationnelle."
}

Write-Host "Initialisation de la base (admin uniquement)..." -ForegroundColor Cyan
Invoke-DockerCommand -Arguments @("compose", "exec", "-T", "api", "node", "dist/database/seed.js") -ErrorMessage "L'initialisation de la base a echoue."

Write-Host "Insertion des donnees laboratoire GLID..." -ForegroundColor Cyan
Invoke-DockerCommand -Arguments @("compose", "exec", "-T", "api", "node", "dist/database/seed-lab-data.js") -ErrorMessage "L'insertion des donnees laboratoire a echoue."

Write-Host "Demarrage du frontend..." -ForegroundColor Cyan
Invoke-DockerCommand -Arguments @("compose", "up", "-d", "web") -ErrorMessage "Le demarrage du frontend a echoue."

Write-Host "Attente du frontend..." -ForegroundColor Cyan
$webReady = $false
for ($attempt = 1; $attempt -le 60; $attempt++) {
    try {
        $response = Invoke-WebRequest "http://localhost:4200" -UseBasicParsing -TimeoutSec 3
        if ($response.StatusCode -eq 200) {
            $webReady = $true
            break
        }
    }
    catch {
        Start-Sleep -Seconds 2
    }
}

if (-not $webReady) {
    & docker compose ps
    & docker compose logs --tail=200 web
    throw "Le frontend LabFlow n'est pas devenu operationnel."
}

Write-Host ""
Write-Host "LabFlow est operationnel." -ForegroundColor Green
Write-Host "Application : http://localhost:4200" -ForegroundColor Green
Write-Host "API         : http://localhost:3000/api" -ForegroundColor Green
Write-Host "Swagger     : http://localhost:3000/api/docs" -ForegroundColor Green
Write-Host "Admin       : admin@iit.tn / LabFlow@2026" -ForegroundColor Green
Write-Host "Utilisateur : nassim.farhat@iit.tn / User@2026" -ForegroundColor Green
Write-Host ""
& docker compose ps
