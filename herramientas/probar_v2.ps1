# Lanza los 4 grupos de la prueba a la vez y muestra los resultados juntos.
$n='D:\PROYECTOS CLAUDE\VIDEOS\tools\node\node.exe'; $r=Split-Path $PSScriptRoot
$env:NODE_NO_WARNINGS='1'
& $n "$r\v2\construir.mjs"
$t="$env:TEMP\probar_v2"; New-Item -ItemType Directory -Force $t | Out-Null
$p='a','b','c','d' | ForEach-Object { Start-Process $n -ArgumentList "`"$r\herramientas\probar_v2.mjs`" $_" -NoNewWindow -PassThru -RedirectStandardOutput "$t\$_.txt" -RedirectStandardError "$t\$_.err" }
$p | Wait-Process -Timeout 55 -ErrorAction SilentlyContinue
$p | Where-Object { -not $_.HasExited } | ForEach-Object { "SIN TERMINAR en 55 s: proceso $($_.Id)"; taskkill /PID $_.Id /T /F | Out-Null }
foreach($g in 'a','b','c','d'){ Get-Content "$t\$g.txt","$t\$g.err" -Encoding UTF8 }
