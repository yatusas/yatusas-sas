// Genera los polÃ­gonos del diagrama de cometa (datos de ejemplo)
const x0 = 140, dx = 62.5; // 0..40 m cada 5 m
const filas = [
  { c: 80, d: [20, 28, 22, 10, 3, 0, 0, 0, 0] },
  { c: 150, d: [0, 4, 14, 26, 28, 20, 8, 2, 0] },
  { c: 220, d: [0, 0, 0, 0, 4, 12, 22, 28, 26] },
];
for (const f of filas) {
  const arriba = f.d.map((w, i) => `${x0 + i * dx} ${f.c - w * 0.8}`);
  const abajo = f.d.map((w, i) => `${x0 + i * dx} ${f.c + w * 0.8}`).reverse();
  console.log(`M${arriba.join(" L")} L${abajo.join(" L")}Z`);
}

