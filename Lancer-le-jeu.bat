@echo off
chcp 65001 >nul
title Canal Survie
cd /d "%~dp0"
if not exist "scripts\serveur.mjs" goto incomplet
where node >nul 2>nul
if errorlevel 1 goto sansnode
:version
set MAJEURE=0
for /f "tokens=1 delims=v." %%a in ('node -v') do set MAJEURE=%%a
if %MAJEURE% LSS 20 goto ancien
set OUVRIR=1
node scripts\serveur.mjs
pause
exit /b 0

:incomplet
echo.
echo   Le dossier du jeu est incomplet.
echo   Faites un clic droit sur le fichier zip, choisissez "Extraire tout",
echo   puis relancez Lancer-le-jeu depuis le dossier extrait.
echo.
pause
exit /b 1

:ancien
echo.
echo   Votre version de Node.js est trop ancienne pour le jeu.
echo   Installez la version LTS depuis https://nodejs.org puis relancez ce fichier.
echo.
pause
exit /b 1

:sansnode
echo.
echo   Il manque Node.js, le programme gratuit qui fait tourner le jeu.
where winget >nul 2>nul
if errorlevel 1 goto manuel
echo   Windows peut l'installer pour vous, une seule fois.
echo.
choice /c ON /m "  Installer Node.js maintenant (O = oui, N = non)"
if errorlevel 2 goto manuel
winget install -e --id OpenJS.NodeJS.LTS --source winget --accept-source-agreements --accept-package-agreements
set "PATH=%PATH%;%ProgramFiles%\nodejs"
where node >nul 2>nul
if errorlevel 1 goto manuel
goto version

:manuel
echo.
echo   Installez Node.js depuis https://nodejs.org (bouton LTS),
echo   puis relancez ce fichier.
echo.
pause
exit /b 1
