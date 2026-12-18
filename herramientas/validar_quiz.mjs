// Revisa quizzes y tarjetas: 5 preguntas, 4 opciones, índice correcto válido, y reparto de respuestas.
// Uso: node herramientas/validar_quiz.mjs 4.1 4.2 ...
import fs from "node:fs";
const codigos = process.argv.slice(2);
for (const c of codigos) {
  const q = JSON.parse(fs.readFileSync(`quiz/${c}.json`, "utf8"));
  const t = JSON.parse(fs.readFileSync(`flashcards/${c}.json`, "utf8"));
  const malas = q.filter((p) => p.opciones.length !== 4 || !(p.correcta >= 0 && p.correcta < 4) || !p.explicacion);
  console.log(`${c}: ${q.length} preguntas, respuestas ${q.map((p) => p.correcta).join("")}, problemas ${malas.length}; ${t.length} tarjetas`);
}
