' Cat-ear desktop pet - silent launcher
' Launch Electron through Node with a clean environment.
Set WshShell = CreateObject("WScript.Shell")
appDir = Left(WScript.ScriptFullName, InStrRev(WScript.ScriptFullName, "\") - 1)
launcher = appDir & "\electron-launcher.js"
nodeExe = "node.exe"

If CreateObject("Scripting.FileSystemObject").FileExists(launcher) Then
  WshShell.Run """" & nodeExe & """ """ & launcher & """", 0, False
Else
  WshShell.Popup "Launcher not found: " & launcher, 5, "Cat-ear desktop pet", 48
End If
