# Revisa los enlaces externos de las fuentes (contenido/*/*.md) y guarda el resultado.
# Uso: powershell -File herramientas\revisar_enlaces.ps1
param([string]$Raiz = (Split-Path $PSScriptRoot -Parent))
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$urls = Select-String -Path "$Raiz\contenido\*\*.md" -Pattern '\]\((https?://[^)\s]+)\)' -AllMatches -Encoding UTF8 |
  ForEach-Object { $f = $_.Path; $_.Matches | ForEach-Object { [pscustomobject]@{ Url = $_.Groups[1].Value; Archivo = (Split-Path $f -Leaf) } } } |
  Sort-Object Url -Unique
$ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'
$res = foreach ($u in $urls) {
  $estado = ''
  try {
    $r = Invoke-WebRequest -Uri $u.Url -UseBasicParsing -UserAgent $ua -TimeoutSec 20 -MaximumRedirection 8 -Method Get
    $estado = [string]$r.StatusCode
  } catch {
    if ($_.Exception.Response) { $estado = [string][int]$_.Exception.Response.StatusCode } else { $estado = 'ERR: ' + $_.Exception.Message.Split("`n")[0] }
  }
  [pscustomobject]@{ Estado = $estado; Archivo = $u.Archivo; Url = $u.Url }
}
$res | Sort-Object Estado | Format-Table -AutoSize | Out-String -Width 400 | Set-Content "$Raiz\herramientas\enlaces_resultado.txt" -Encoding UTF8
"Listo: $($res.Count) enlaces; no 200: $(($res | Where-Object { $_.Estado -ne '200' }).Count)"
