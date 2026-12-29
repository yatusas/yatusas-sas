# Construye el sitio v2 y lanza los 10 grupos de la prueba, de dos en dos (más a la vez satura el equipo y tarda más).
param([string[]]$grupos=@('c','a','i','j','b','e','f','d','g','h')) # se puede pedir solo una parte: -grupos a,c
$n='D:\PROYECTOS CLAUDE\VIDEOS\tools\node\node.exe'; $r=Split-Path $PSScriptRoot
$env:NODE_NO_WARNINGS='1'
& $n "$r\v2\construir.mjs" | Select-Object -Last 2
$t="$env:TEMP\probar_v2"; New-Item -ItemType Directory -Force $t | Out-Null
$cola=[Collections.Queue]$grupos; $viven=@(); $ini=Get-Date
while($cola.Count -or $viven.Count){
  $viven=@($viven | Where-Object { -not $_.HasExited })
  while($viven.Count -lt 2 -and $cola.Count){ $g=$cola.Dequeue(); $viven+=Start-Process $n -ArgumentList "`"$r\herramientas\probar_v2.mjs`" $g 50" -NoNewWindow -PassThru -RedirectStandardOutput "$t\$g.txt" -RedirectStandardError "$t\$g.err" }
  if(((Get-Date)-$ini).TotalSeconds -gt 100){ $viven | ForEach-Object { "SIN TERMINAR: proceso $($_.Id)"; taskkill /PID $_.Id /T /F 2>$null | Out-Null }; break }
  Start-Sleep -Milliseconds 300
}
foreach($g in $grupos){ Get-Content "$t\$g.txt","$t\$g.err" -Encoding UTF8 | ForEach-Object { $_.Substring(0,[math]::Min(300,$_.Length)) } }
