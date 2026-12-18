import fs from "node:fs";
const dir = "D:/PROYECTOS CLAUDE/VIDEO IB/yatusas-sas/quiz/";
const metas = { "2.1": [1, 3, 0, 2, 3], "2.2": [2, 0, 3, 1, 2], "2.3": [0, 3, 2, 1, 3], "2.4": [3, 1, 0, 2, 1], "2.5": [2, 0, 3, 1, 0] };
for (const [c, m] of Object.entries(metas)) {
  const ruta = dir + c + ".json";
  const q = JSON.parse(fs.readFileSync(ruta, "utf8"));
  q.forEach((p, i) => {
    const t = m[i], o = p.opciones;
    [o[p.correcta], o[t]] = [o[t], o[p.correcta]];
    p.correcta = t;
  });
  const txt = "[\n" + q.map((p) => "  {\n" +
    `    "pregunta": ${JSON.stringify(p.pregunta)},\n` +
    `    "opciones": [${p.opciones.map((x) => JSON.stringify(x)).join(", ")}],\n` +
    `    "correcta": ${p.correcta},\n` +
    `    "explicacion": ${JSON.stringify(p.explicacion)}\n  }`).join(",\n") + "\n]\n";
  fs.writeFileSync(ruta, txt, "utf8");
  console.log(c, q.map((p) => p.correcta).join(""), q.map((p) => p.opciones[p.correcta].slice(0, 30)).join(" | "));
}
