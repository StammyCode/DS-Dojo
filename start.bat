@echo off
REM ============================================================
REM  DS Dojo - local launcher
REM  Serves the app on http://localhost:8000 and opens your browser.
REM  Running via a local server (instead of double-clicking
REM  index.html) makes the JS sandbox, Python (Pyodide) and
REM  Judge0 all work reliably.
REM ============================================================
cd /d "%~dp0"
echo Starting DS Dojo on http://localhost:8000 ...
start "" "http://localhost:8000/index.html"
where python >nul 2>nul
if %errorlevel%==0 (
  python -m http.server 8000
) else (
  where py >nul 2>nul
  if %errorlevel%==0 (
    py -m http.server 8000
  ) else (
    echo Python was not found. Install Python, or open index.html directly
    echo (JavaScript practice + the UI still work from a file, but Python/Judge0 may not^).
    pause
  )
)
