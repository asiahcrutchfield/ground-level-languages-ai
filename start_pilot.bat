@echo off
rem Double-click to run the pilot on this laptop. Works without internet.
cd /d "%~dp0"
start "" chrome "http://localhost:8765/pilot_links.html"
echo Keep this window open during the test. Close it when you finish.
python -m http.server 8765 --bind 127.0.0.1
pause
