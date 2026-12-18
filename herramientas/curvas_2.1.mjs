const S = []; for (let t = 0; t <= 10.001; t += 0.5) { const f = 1 / (1 + Math.exp(-1.1 * (t - 5))); S.push(`${(390 + 24 * t).toFixed(1)} ${(280 - 180 * f).toFixed(1)}`); }
const J = []; for (let t = 0; t <= 7.001; t += 0.5) { const r = 1.16 * (Math.exp(0.75 * t) - 1); J.push(`${(55 + 28.57 * t).toFixed(1)} ${(280 - r).toFixed(1)}`); }
console.log("S: M" + S.join(" L")); console.log("J: M" + J.join(" L"));
