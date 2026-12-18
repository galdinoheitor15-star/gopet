// GO! Pet: abertura em linha, capa com o Simba, banho de espuma, rota do táxi dog e agenda pelo WhatsApp
import Lenis from '../vendor/lenis.mjs';
import { linha, carro } from './marca.js';
import { criarEspuma } from './espuma.js';
import { COLUNAS } from './fotos.js';

const { gsap, ScrollTrigger } = window;
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const toque = matchMedia('(pointer: coarse)').matches;
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ZAP = 'https://wa.me/5562985564063?text=';
const { clamp } = gsap.utils, trecho = (a, b, v) => clamp(0, 1, (v - a) / (b - a));
$$('[data-linha]').forEach(e => { e.innerHTML = linha; });

/* ---------- Rolagem ---------- */
let lenis = null;
if (!calmo) {
  lenis = new Lenis({ lerp: .1, autoRaf: false });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'), alvo = a && $(a.getAttribute('href'));
  if (!alvo || a.classList.contains('pular')) return;
  e.preventDefault();
  if (a.dataset.servico) { $(`[name=servico][value="${a.dataset.servico}"]`).checked = true; atualizar(); }
  // o banho começa por baixo da capa: para depois que a espuma saiu
  const y = a.hash === '#inicio' ? 0 : a.hash === '#banho' && lenis ? alvo.offsetTop + innerHeight * .62 : alvo;
  if (lenis) lenis.scrollTo(y, { duration: 1.6 }); else alvo.scrollIntoView();
  alvo.setAttribute('tabindex', '-1'); alvo.focus({ preventScroll: true });
  history.replaceState(null, '', a.hash);
});
const topo = $('#topo'), fixo = $('[data-fixo]');
let antes = 0, naAgenda = false;
const mostraFixo = () => fixo.classList.toggle('ve', scrollY > innerHeight * 1.5 && !naAgenda);
new IntersectionObserver(([e]) => { naAgenda = e.isIntersecting; mostraFixo(); }, { rootMargin: '-30% 0px -20% 0px' }).observe($('#agenda'));
addEventListener('scroll', () => {
  const y = scrollY;
  topo.classList.toggle('rolou', y > innerHeight * .8);
  if (y < 200 || y < antes - 2) topo.classList.remove('some'); else if (y > antes + 2) topo.classList.add('some');
  mostraFixo(); antes = y;
}, { passive: true });

/* ---------- Capa e banho: a espuma costura as duas cenas ---------- */
const simba = $('[data-simba]'), G = $('[data-g]'), O = $('[data-o]'), capa = $('.inicio__palco');
const quadro = $('[data-quadro]'), depois = $('[data-depois]'), secBanho = $('#banho');
const est = { capa: 0, banho: 0 };
let faixa = null;
function cena() {
  const { capa: q, banho: b } = est, f = .16; // f: folga para as bolhas sumirem fora da tela
  faixa = null;
  if (q > .5 && b < .2) faixa = { x: 0, y: 0, w: innerWidth, h: innerHeight, topo: 1 + f - trecho(.5, 1, q) * (1 + 2 * f), base: 1 + f - trecho(.02, .2, b) * (1 + 2 * f) };
  else if (b > .4 && b < .8) {
    const r = quadro.getBoundingClientRect();
    faixa = { x: r.left, y: r.top, w: r.width, h: r.height, topo: 1 + f - trecho(.4, .57, b) * (1 + 2 * f), base: 1 + f - trecho(.61, .8, b) * (1 + 2 * f) };
  }
  const fim = q >= .995;
  capa.style.visibility = fim ? 'hidden' : 'visible';
  secBanho.inert = !fim; // coberto pela capa: fora do teclado
  depois.classList.toggle('ve', b > .59);
  const a = trecho(0, .9, q);
  G.style.transform = `translate3d(${-a * 16}vw,${a * 4}svh,0)`;
  O.style.transform = `translate3d(${a * 16}vw,${a * 4}svh,0)`;
  simba.style.transform = `scale(${1 + a * .3})`;
}
if (!calmo) {
  const pintar = criarEspuma($('#espuma'), toque);
  gsap.ticker.add(t => pintar(faixa, t));
  gsap.to(est, { capa: 1, ease: 'none', onUpdate: cena, scrollTrigger: { trigger: '.inicio', start: 'top top', end: 'bottom bottom', scrub: .4 } });
  gsap.to(est, { banho: 1, ease: 'none', onUpdate: cena, scrollTrigger: { trigger: '.banho', start: 'top top', end: 'bottom bottom', scrub: .4 } });
}

/* ---------- Táxi dog: a linha do logo vira rota ---------- */
const palcoTaxi = $('[data-taxi]'), rota = $('[data-rota]'), van = $('[data-carro]'), paradas = $$('[data-parada]');
van.innerHTML = carro;
rota.innerHTML = '<path fill="none" stroke="#fff" stroke-width="26" stroke-linecap="round" opacity=".55"/><path data-feita fill="none" stroke="#194d89" stroke-width="26" stroke-linecap="round"/>';
const [pista, feita] = $$('path', rota), viagem = { p: calmo ? 1 : 0 };
let comp = 0, marcos = [], plano = true;
function tracar() {
  const b = palcoTaxi.getBoundingClientRect(), P = paradas.map(l => { const r = $('i', l).getBoundingClientRect(); return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2]; });
  const deitado = P[1][0] - P[0][0] > 120; // paradas lado a lado ou empilhadas
  const ini = deitado ? [-160, P[0][1] - 70] : [b.width + 120, $('h2', palcoTaxi).getBoundingClientRect().bottom - b.top + 26], fim = deitado ? [b.width + 200, P[2][1] - 90] : [P[2][0] - 10, b.height + 180];
  const pts = [ini, ...P, fim];
  let d = `M${ini}`; marcos = []; plano = deitado;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], mx = (x1 - x0) / 2, my = (y1 - y0) / 2;
    d += deitado ? `C${x0 + mx} ${y0} ${x1 - mx} ${y1} ${x1} ${y1}` : i === 1 ? `C${x0 - 180} ${y0} ${x1} ${y0} ${x1} ${y1}` : `C${x0} ${y0 + my} ${x1} ${y1 - my} ${x1} ${y1}`;
    feita.setAttribute('d', d); marcos.push(feita.getTotalLength());
  }
  pista.setAttribute('d', d); comp = marcos.at(-1);
  feita.style.strokeDasharray = comp; dirigir();
}
function dirigir() {
  const s = viagem.p * comp, a = feita.getPointAtLength(s), z = feita.getPointAtLength(Math.min(comp, s + 6)), w = van.offsetWidth;
  feita.style.strokeDashoffset = comp - s;
  // na rota em pé (celular) o furgão desce sem girar
  const ang = plano ? Math.atan2(z.y - a.y, z.x - a.x) * 180 / Math.PI : 0, vira = !plano && z.x - a.x < -2;
  van.style.transform = `translate(${a.x - w / 2}px,${a.y - w * .52}px) rotate(${clamp(-24, 24, ang) * .7}deg) scaleX(${vira ? -1 : 1})`;
  if (!calmo) paradas.forEach((l, i) => { l.style.opacity = .7 + trecho(marcos[i] - 170, marcos[i] + 10, s) * .3; });
}
new ResizeObserver(() => tracar()).observe($('.paradas'));
addEventListener('load', tracar);
if (calmo) van.hidden = true;
else {
  gsap.to(viagem, { p: 1, ease: 'none', onUpdate: dirigir, scrollTrigger: { trigger: '.taxi', start: 'top 35%', end: 'bottom bottom', scrub: .5 } });
  gsap.utils.toArray('.roda', van).forEach((r, i) => gsap.to(r, { rotation: 360 * 9, svgOrigin: `${i ? 310 : 92} 188`, ease: 'none', scrollTrigger: { trigger: '.taxi', start: 'top 35%', end: 'bottom bottom', scrub: .5 } }));
}

/* ---------- Álbum ---------- */
$('[data-colunas]').innerHTML = COLUNAS.map(c => `<div class="album__col">${c.map(f => `<img src="img/${f.a}" width="${f.w}" height="${f.h}" alt="${f.alt}" loading="lazy">`).join('')}</div>`).join('');

/* ---------- Movimento das seções ---------- */
if (!calmo) {
  $$('[data-sobe]').forEach(t => gsap.fromTo(t, { clipPath: 'inset(0% 0% 100% 0%)', y: '.6em' }, { clipPath: 'inset(-5% 0% -10% 0%)', y: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: t.parentElement, start: 'top 75%' } }));
  const cruza = (alvo, de, para, onde) => gsap.fromTo(alvo, de, { ...para, ease: 'none', scrollTrigger: { trigger: onde, start: 'top bottom', end: 'bottom top', scrub: true } });
  $$('.album__col').forEach((c, i) => cruza(c, { yPercent: i % 2 ? -16 : 12 }, { yPercent: i % 2 ? 12 : -16 }, '.album'));
  cruza('.prateleira__foto img', { yPercent: -6 }, { yPercent: 6 }, '.prateleira');
  gsap.fromTo('[data-mingau]', { yPercent: 70 }, { yPercent: 0, duration: 1.1, ease: 'back.out(1.3)', scrollTrigger: { trigger: toque ? '[data-mingau]' : '.notas', start: toque ? 'top 95%' : 'top 35%' } });
  const c = $('[data-palavras]'), frase = c.textContent;
  c.innerHTML = `<span class="so-leitor">${frase}</span><span aria-hidden="true">${frase.split(' ').map(w => `<span class="pl">${w}</span>`).join(' ')}</span>`;
  gsap.fromTo('.pl', { opacity: .55 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: c, start: 'top 80%', end: 'bottom 55%', scrub: .4 } });
}

/* ---------- Agenda ---------- */
const ficha = $('[data-ficha]'), balao = $('[data-balao]'), enviar = $('[data-enviar]'), chave = $('[data-chave]'), taxi = $('[name=taxi]'), aviso = $('[data-aviso]');
let espera, eraProduto = false;
function atualizar() {
  const d = new FormData(ficha), produto = d.get('servico') === 'ração ou produto', sabado = d.get('dia') === 'sábado';
  $('[data-produto]').hidden = !produto; $('[data-dia]').hidden = chave.hidden = produto;
  taxi.disabled = sabado; if (sabado) taxi.checked = false;
  aviso.textContent = sabado ? 'Aos sábados não tem táxi dog' : 'Segunda a sexta, das 8h às 18h';
  const nome = d.get('nome').trim(), quem = nome ? `${d.get('porte') === 'gato' ? 'meu gato' : 'meu'} ${d.get('porte') === 'gato' ? '' : d.get('porte')}`.trim() + `, ${nome}` : `meu ${d.get('porte')}`;
  const m = produto
    ? `Oi, GO! Pet! Quero ${d.get('produto').trim() || 'ração ou um produto'} para ${quem}.`
    : `Oi, GO! Pet! Quero agendar ${d.get('servico')} para ${quem}. Melhor dia: ${d.get('dia')}${sabado ? ' de manhã' : ''}.${taxi.checked ? ' Preciso do táxi dog.' : ''}`;
  balao.textContent = m; enviar.href = ZAP + encodeURIComponent(m);
  if (produto !== eraProduto) { eraProduto = produto; clearTimeout(espera); espera = setTimeout(() => ScrollTrigger.refresh(), 300); }
}
ficha.addEventListener('input', atualizar);
ficha.addEventListener('submit', e => e.preventDefault());
ficha.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input[type=text]')) { e.preventDefault(); enviar.click(); } });
atualizar();

/* ---------- Abertura ---------- */
const entrada = () => gsap.timeline()
  .from([G, O], { yPercent: 130, duration: 1.1, stagger: .08, ease: 'expo.out', clearProps: 'transform' }, 0)
  .from(simba, { yPercent: 105, duration: 1.2, ease: 'back.out(1.15)', clearProps: 'transform' }, .15)
  .from('.inicio [data-entra]', { y: 30, opacity: 0, duration: .8, stagger: .1, ease: 'power3.out' }, .75)
  .add(cena);
function abrir() {
  const caixa = $('#abertura');
  if (!document.documentElement.classList.contains('js')) { caixa.remove(); document.documentElement.classList.add('js'); cena(); return; }
  let viu = false;
  try { viu = !!sessionStorage.getItem('gopet_abriu'); sessionStorage.setItem('gopet_abriu', '1'); } catch { /* sem armazenamento */ }
  if (calmo || viu || scrollY > 50) { caixa.remove(); if (!calmo && scrollY < 50) entrada(); return; }
  const atras = $$('main, .topo, .zap, .rodape, .pular');
  caixa.innerHTML = linha; lenis.stop(); atras.forEach(x => { x.inert = true; });
  const tracos = $$('.t', caixa);
  tracos.forEach(t => { const L = t.getTotalLength() + 2; gsap.set(t, { strokeDasharray: L, strokeDashoffset: L }); });
  const tl = gsap.timeline()
    .to(tracos[0], { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' }, .1)
    .to(tracos[1], { strokeDashoffset: 0, duration: .7, ease: 'power2.inOut' }, .75)
    .from('.abertura .olho', { scale: 0, transformOrigin: '50% 50%', duration: .35, stagger: .1, ease: 'back.out(3)' }, 1.2)
    .from('.abertura .ponto', { y: -700, duration: .55, stagger: .1, ease: 'bounce.out' }, 1.35)
    .to('.abertura svg', { scale: .8, opacity: 0, duration: .3, ease: 'power2.in' }, 2.15)
    .fromTo(caixa, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: .6, ease: 'expo.inOut' }, 2.3)
    .add(entrada(), 2.45)
    .add(() => { caixa.remove(); lenis.start(); atras.forEach(x => { x.inert = false; }); }, 2.95);
  caixa.addEventListener('pointerdown', () => tl.timeScale(4), { once: true });
}
let largura = innerWidth;
addEventListener('resize', () => { if (innerWidth === largura && toque) return; largura = innerWidth; tracar(); cena(); });
document.fonts.ready.then(() => { tracar(); ScrollTrigger.refresh(); abrir(); window.__gopet = true; })
  .catch(() => { $('#abertura')?.remove(); $$('[inert]').forEach(x => { x.inert = false; }); lenis?.start(); window.__gopet = true; });
addEventListener('load', () => ScrollTrigger.refresh());
