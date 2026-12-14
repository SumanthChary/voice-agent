@echo off
REM Starts n8n with the public tunnel URL so webhook addresses are correct.
REM 1) In another window first run:  cloudflared.exe tunnel --url http://localhost:5678
REM 2) Copy the https://....trycloudflare.com address it prints, then run this file.
set /p TUNNEL=Paste your tunnel URL (no trailing slash):
REM Lets Node trust the Windows certificate store (needed on networks that re-sign HTTPS traffic).
set NODE_OPTIONS=--use-system-ca
set WEBHOOK_URL=%TUNNEL%/
echo Starting n8n with WEBHOOK_URL=%WEBHOOK_URL%
n8n start
