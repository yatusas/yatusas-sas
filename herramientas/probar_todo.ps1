param([string[]]$grupos) # sin nada: todos los grupos
$r='D:\PROYECTOS CLAUDE\VIDEO IB\yatusas-sas'; $n='D:\PROYECTOS CLAUDE\VIDEOS\tools\node\node.exe'; $env:NODE_NO_WARNINGS='1'; [Console]::OutputEncoding=[Text.Encoding]::UTF8
& $n "$r\v2\construir.mjs" | Select-Object -Last 1
$t="$env:TEMP\probar_v2"; New-Item -ItemType Directory -Force $t | Out-Null
$todos='n1','n2','n3','n4','n5','q1','q2','q3','q4','w1','w2','w3','w4','w5','w6','w7','c1','c2','c3','c4','c5','c6','c7','c8','c9','x','y','z','r1','r2','r3','r4','r5','r6','r7','r8','k','l','m','n','o','a','i','j','b','c','d','e','f','g','h','t3','t4','t5','t6','t7','t8','v3','v4','v5','v6','v7','v8'; if($grupos){$todos=$grupos}; $cola=[Collections.Queue]$todos; $viven=@()
while($cola.Count -or $viven.Count){ $viven=@($viven | Where-Object { -not $_.HasExited }); while($viven.Count -lt 2 -and $cola.Count){ $g=$cola.Dequeue(); $viven+=Start-Process $n -ArgumentList "`"$r\herramientas\probar_v2.mjs`" $g 180" -NoNewWindow -PassThru -RedirectStandardOutput "$t\$g.txt" -RedirectStandardError "$t\$g.err" }; Start-Sleep -Milliseconds 400 }
foreach($g in $todos){ Get-Content "$t\$g.txt","$t\$g.err" -Encoding UTF8 | Where-Object { $_ -match '^\[grupo|✗|Error' } | ForEach-Object { $_.Substring(0,[math]::Min(300,$_.Length)) } }
