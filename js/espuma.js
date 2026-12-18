// Espuma de banho em canvas: uma faixa de bolhas que sobe pela área e sai por cima.
// estado = { x, y, w, h, topo, base } com topo e base em fração da altura (1 = embaixo, 0 = em cima).
export function criarEspuma(tela, leve) {
  const c = tela.getContext('2d'), escala = Math.min(devicePixelRatio || 1, leve ? 1.25 : 1.5);
  let W = 0, H = 0, sujo = false;
  const medir = () => {
    // no celular, a barra do navegador e o teclado mudam só a altura: não refaz o canvas
    if (leve && W === innerWidth && Math.abs(innerHeight - H) < 400) return;
    W = innerWidth; H = innerHeight; tela.width = W * escala; tela.height = H * escala;
  };
  medir(); addEventListener('resize', medir);

  // a bolha é desenhada uma vez e depois só copiada
  const bolha = document.createElement('canvas'); bolha.width = bolha.height = 200;
  const b = bolha.getContext('2d'), g = b.createRadialGradient(78, 70, 8, 100, 100, 98);
  g.addColorStop(0, '#ffffff'); g.addColorStop(.62, '#f2f9ff'); g.addColorStop(.88, '#cfe6ff'); g.addColorStop(1, '#a9cff5');
  b.fillStyle = g; b.beginPath(); b.arc(100, 100, 98, 0, 7); b.fill();
  b.fillStyle = '#ffffff'; b.beginPath(); b.ellipse(66, 56, 22, 13, -.7, 0, 7); b.fill();

  const n = leve ? 90 : 170, sorte = (a, z) => a + Math.random() * (z - a);
  const B = Array.from({ length: n }, (_, i) => {
    const solta = i % 9 === 0;
    return { u: (i * .618) % 1, borda: i % 2, d: solta ? sorte(-190, -70) : sorte(-34, 46), r: solta ? sorte(6, 22) : sorte(26, 84), f: sorte(0, 6.3) };
  }).sort((a, z) => a.r - z.r);
  const miolo = Array.from({ length: leve ? 60 : 120 }, (_, i) => ({ u: (i * .7549) % 1, v: (i * .5698) % 1, r: sorte(34, 120), f: sorte(0, 6.3) }));

  return function desenhar(estado, t) {
    if (!estado) { if (sujo) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, tela.width, tela.height); sujo = false; } return; }
    if (W !== innerWidth) medir();
    // a escala vem do tamanho real na tela, que pode mudar com a barra do navegador
    const caixa = tela.getBoundingClientRect();
    c.setTransform(tela.width / caixa.width, 0, 0, tela.height / caixa.height, 0, 0);
    sujo = true; c.clearRect(0, 0, caixa.width, caixa.height);
    const { x, y, w, h, topo, base } = estado, yT = y + topo * h, yB = y + base * h, k = Math.min(1, Math.max(.45, w / 1000));
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.fillStyle = '#e6f3ff'; c.fillRect(x, yT, w, Math.max(0, yB - yT));
    for (const m of miolo) {
      const my = y + m.v * h;
      if (my < yT + 30 || my > yB - 30) continue;
      c.globalAlpha = .6; const r = m.r * k; c.drawImage(bolha, x + m.u * w - r + Math.sin(t + m.f) * 5, my - r + Math.cos(t * .8 + m.f) * 5, r * 2, r * 2);
    }
    c.globalAlpha = 1;
    for (const q of B) {
      const r = q.r * k, lado = q.borda ? -1 : 1;
      c.drawImage(bolha, x + q.u * w - r + Math.sin(t * 1.3 + q.f) * 8, (q.borda ? yB : yT) + q.d * lado * k - r + Math.cos(t + q.f) * 6, r * 2, r * 2);
    }
    c.restore();
  };
}
