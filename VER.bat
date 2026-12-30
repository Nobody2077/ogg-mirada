@echo off
cd /d "%~dp0sitio"
start "" msedge http://127.0.0.1:8761
py -m http.server 8761 --bind 127.0.0.1
