@echo off
cd /d "%~dp0"
start "" http://localhost:8080/login.html
java Server.java
pause
