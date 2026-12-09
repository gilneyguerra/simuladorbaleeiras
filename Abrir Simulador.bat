@echo off
rem Abre o Simulador de Baleeiras em janela propria (modo aplicativo): sem abas, sem barra de
rem endereco e sem favoritos, ja em tela cheia. Usa o Chrome; se nao houver, o Edge.
setlocal
set "ARQ=%~dp0Simulador de Baleeiras.html"
if not exist "%ARQ%" ( echo Nao achei "%ARQ%" & pause & exit /b 1 )
set "URL=file:///%ARQ:\=/%"
set "URL=%URL: =%%20%"
set "CHROME=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" set "CHROME=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" set "CHROME=%LocalAppData%\Google\Chrome\Application\chrome.exe"
set "EDGE=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%EDGE%" set "EDGE=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if exist "%CHROME%" goto chrome
if exist "%EDGE%" goto edge
rem sem Chrome nem Edge nos locais padrao: abre no navegador padrao, como aba
start "" "%ARQ%"
exit /b 0
:chrome
start "" "%CHROME%" --app="%URL%" --start-fullscreen
exit /b 0
:edge
start "" "%EDGE%" --app="%URL%" --start-fullscreen
exit /b 0
