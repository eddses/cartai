/* Cartaí · interações */
(() => {
  const raiz = document.documentElement;
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = id => document.getElementById(id);
  const ico = n => `<svg class="ico"><use href="#i-${n}"/></svg>`;

  /* ---------- entrada suave ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); }
  }), { threshold: .12 });
  document.querySelectorAll('.rev,.listra,.carimbo-postal,.cenarios').forEach(el => io.observe(el));
  // o slogan do rodapé começa recortado (invisível), então quem dispara a escrita é o bloco do rodapé
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); document.querySelector('footer .escrita').classList.add('on'); } }, { threshold: .35 })
    .observe(document.querySelector('footer .wrap'));

  /* ---------- portal: abrir a carta ---------- */
  const portal = $('portal');
  if (raiz.classList.contains('fechado')) {
    let aberta = false;
    const abrir = () => {
      if (aberta) return; aberta = true;
      try { sessionStorage.setItem('cartai-aberta', '1'); } catch (e) {}
      try { window.goatcounter && goatcounter.count && goatcounter.count({ path: 'abriu-a-cartinha', title: 'Abriu a cartinha', event: true }); } catch (e) {}
      const r = reduz ? 0 : 1;
      portal.classList.add('abrindo');
      setTimeout(() => portal.classList.add('aba-atras'), 600 * r);
      setTimeout(() => portal.classList.add('carta-sai'), 750 * r);
      setTimeout(() => { portal.classList.add('some'); raiz.classList.remove('fechado'); scrollTo(0, 0); posBolhas(); }, 1900 * r);
      setTimeout(() => portal.remove(), 2900 * r);
    };
    $('abrirCarta').addEventListener('click', abrir);
    addEventListener('keydown', e => { if (e.key === 'Escape') abrir(); });
  } else portal.remove();

  /* ---------- modo noite ---------- */
  const btTema = $('tema');
  const aplicaTema = t => {
    if (t === 'noite') raiz.dataset.tema = 'noite'; else delete raiz.dataset.tema;
    btTema.setAttribute('aria-label', t === 'noite' ? 'Ativar modo dia' : 'Ativar modo noite');
    btTema.title = t === 'noite' ? 'Modo dia' : 'Modo noite';
    document.querySelector('meta[name=theme-color]').content = t === 'noite' ? '#170a0c' : '#590e0f';
  };
  let temaSalvo = 'dia';
  try { temaSalvo = localStorage.getItem('cartai-tema') || 'dia'; } catch (e) {}
  aplicaTema(temaSalvo);
  btTema.addEventListener('click', () => {
    const t = raiz.dataset.tema === 'noite' ? 'dia' : 'noite';
    try { localStorage.setItem('cartai-tema', t); } catch (e) {}
    aplicaTema(t);
  });

  /* ---------- brilho do vidro segue o dedo/mouse ---------- */
  if (!reduz) {
    let alvo = null;
    addEventListener('pointermove', e => {
      const v = e.target.closest && e.target.closest('.vidro');
      if (!v) return;
      if (alvo === v || !alvo) alvo = v;
      alvo = v;
      const r = v.getBoundingClientRect();
      v.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      v.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  /* ---------- navegação: bolha líquida + seção atual ---------- */
  const navs = [$('menu'), $('doca')];
  const secs = [...document.querySelectorAll('[data-spy]')];
  let atual = '';
  function posBolhas() {
    navs.forEach(nav => {
      const bolha = nav.querySelector('.bolha');
      const a = [...nav.querySelectorAll('a')].find(x => x.dataset.sec.split(' ').includes(atual));
      nav.querySelectorAll('a').forEach(x => x.classList.toggle('ativo', x === a));
      if (!a || !nav.offsetParent) { bolha.style.opacity = 0; return; }
      bolha.style.opacity = 1;
      bolha.style.width = a.offsetWidth + 'px';
      bolha.style.transform = `translateX(${a.offsetLeft}px)`;
      if (nav.id === 'doca') { bolha.style.top = a.offsetTop + 'px'; bolha.style.bottom = 'auto'; bolha.style.height = a.offsetHeight + 'px'; }
    });
  }
  function espia() {
    const lim = innerHeight * .42;
    let id = secs[0].id;
    for (const s of secs) { if (s.getBoundingClientRect().top <= lim) id = s.id; }
    if (id !== atual) { atual = id; posBolhas(); }
  }
  addEventListener('resize', posBolhas);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(posBolhas);

  /* ---------- rolagem: progresso + parallax + espia ---------- */
  const prog = $('progresso');
  const par = [...document.querySelectorAll('[data-par]')];
  let tick = false;
  function quadro() {
    const h = raiz.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
    if (!reduz) par.forEach(el => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom > -200 && r.top < innerHeight + 200) el.style.transform = `translateY(${r.top * -parseFloat(el.dataset.par)}px)`;
    });
    espia();
    tick = false;
  }
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(quadro); } }, { passive: true });
  quadro();

  /* ---------- a cartinha do topo inclina com o mouse ---------- */
  const p3 = $('produto3d'), hero = document.querySelector('.hero');
  if (!reduz && matchMedia('(pointer:fine)').matches) {
    hero.addEventListener('mousemove', e => {
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      p3.style.transform = `perspective(900px) rotateY(${x * 12}deg) rotateX(${-y * 10}deg) rotate(-4deg)`;
    });
    hero.addEventListener('mouseleave', () => p3.style.transform = '');
  }

  /* ---------- números que contam ---------- */
  const ioN = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; ioN.unobserve(e.target);
    const fim = +e.target.dataset.n; if (reduz) return;
    const t0 = performance.now(), dur = 900;
    (function passo(t) {
      const k = Math.min((t - t0) / dur, 1);
      e.target.textContent = Math.round(fim * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(passo);
    })(t0);
  }), { threshold: .6 });
  document.querySelectorAll('[data-n]').forEach(el => ioN.observe(el));

  /* ---------- provador de cores ---------- */
  const prov = $('provador'), peca = $('peca'), nome = $('nomeCor'), desc = $('descCor'), selo = $('selo');
  const amostras = [...prov.querySelectorAll('.amostra')];
  let auto = null, idx = 0, precarregou = false;
  function escolhe(b) {
    if (b.classList.contains('ativa')) return;
    amostras.forEach(x => { x.classList.toggle('ativa', x === b); x.setAttribute('aria-checked', x === b); });
    idx = amostras.indexOf(b);
    prov.style.setProperty('--cor', b.dataset.hex); prov.style.setProperty('--fundo', b.dataset.fundo); prov.dataset.cor = b.dataset.cor;
    prov.classList.add('troca'); peca.classList.add('sai');
    setTimeout(() => {
      peca.src = `img/calcinha-${b.dataset.cor}.webp`; peca.alt = `Calcinha absorvente Cartaí na cor ${b.dataset.nome.toLowerCase()}`;
      peca.classList.remove('sai', 'entra'); void peca.offsetWidth; peca.classList.add('entra');
      nome.textContent = b.dataset.nome; desc.textContent = b.dataset.desc;
      selo.textContent = b.dataset.selo; selo.classList.remove('pop'); void selo.offsetWidth; selo.classList.add('pop');
      prov.classList.remove('troca');
    }, 220);
  }
  const paraAuto = () => { clearInterval(auto); auto = null; };
  amostras.forEach(b => b.addEventListener('click', () => { paraAuto(); escolhe(b); }));
  prov.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (d) { e.preventDefault(); paraAuto(); const b = amostras[(idx + d + amostras.length) % amostras.length]; escolhe(b); b.focus(); }
  });
  // só passeia pelas cores enquanto o provador está na tela, e para quando a pessoa toca
  let tocou = false;
  amostras.forEach(b => b.addEventListener('click', () => tocou = true));
  new IntersectionObserver(es => {
    const visivel = es[0].isIntersecting;
    if (visivel && !precarregou) { precarregou = true; amostras.forEach(b => { new Image().src = `img/calcinha-${b.dataset.cor}.webp`; }); }
    if (visivel && !tocou && !reduz && !auto) auto = setInterval(() => escolhe(amostras[(idx + 1) % amostras.length]), 2800);
    if (!visivel) paraAuto();
  }, { threshold: .5 }).observe(prov);

  /* ---------- abrir a cartinha ---------- */
  const carta = $('carta3d'), dica = $('dica');
  carta.addEventListener('click', () => {
    const ab = carta.classList.toggle('aberta');
    carta.setAttribute('aria-pressed', ab); carta.setAttribute('aria-label', ab ? 'Fechar a cartinha' : 'Abrir a cartinha');
    dica.textContent = ab ? 'toque para fechar' : 'toque para abrir a cartinha';
  });

  /* ---------- onça ---------- */
  const onca = $('onca');
  const falas = ['Tá aí, Cartaí!', 'grrr', 'oi!']; let nf = 0;
  onca.addEventListener('click', () => {
    onca.classList.remove('pula'); void onca.offsetWidth; onca.classList.add('pula');
    const r = document.createElement('span'); r.className = 'rugido'; r.textContent = falas[nf++ % falas.length];
    const sec = onca.closest('section'), rs = sec.getBoundingClientRect(), ro = onca.getBoundingClientRect();
    r.style.left = (ro.left - rs.left + ro.width / 2) + 'px'; r.style.top = (ro.top - rs.top - 20) + 'px';
    sec.appendChild(r); setTimeout(() => r.remove(), 1300);
  });
  onca.addEventListener('animationend', e => { if (e.animationName === 'pulaOnca') onca.classList.remove('pula'); });

  /* ---------- paleta: toque copia o código ---------- */
  const toast = $('toast'); let tt;
  function avisa(html) { toast.innerHTML = html; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 1800); }
  $('paleta').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const hex = b.dataset.hex;
    const ok = () => avisa(`${ico('ok')} ${hex} copiado`);
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(hex).then(ok, () => avisa(hex)); else avisa(hex);
  });

  /* ---------- simulador ---------- */
  const brl = v => (v < 0 ? '− ' : '') + 'R$ ' + Math.abs(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const brl0 = v => (v < 0 ? '− ' : '') + 'R$ ' + Math.round(Math.abs(v)).toLocaleString('pt-BR');
  const um = v => v.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
  const sl = { n: $('s-n'), p: $('s-p'), c: $('s-c'), k: $('s-k'), s: $('s-s'), a: $('s-a') };
  const pinta = i => i.style.setProperty('--pc', ((i.value - i.min) / (i.max - i.min) * 100) + '%');
  function calcula() {
    const n = +sl.n.value, p = +sl.p.value, c = +sl.c.value, k = +sl.k.value, sub = sl.s.value / 100, a = +sl.a.value;
    Object.values(sl).forEach(pinta);
    $('o-n').textContent = n; $('o-p').textContent = brl(p); $('o-c').textContent = brl(c); $('o-k').textContent = k;
    $('o-s').textContent = Math.round(sub * 100) + '%'; $('o-a').textContent = a;
    const gasto = n * p, evitado = gasto * sub, kit = c * k, ciclos = kit / evitado, meses = ciclos * 12 / a;
    const s12 = evitado * a - kit, s24 = evitado * a * 2 - kit, lixo = n * sub * a * 10 / 1000;
    const cic = um(ciclos), mes = Math.ceil(meses);
    const quem = `para quem usa <b>${n} absorventes</b> por ciclo${sub < 1 ? ` e troca ${Math.round(sub * 100)}% deles` : ''}`;
    $('r-frase').innerHTML = ciclos <= 36
      ? `O kit se paga em <b>${cic} ciclos</b> (cerca de ${mes} ${mes === 1 ? 'mês' : 'meses'}) ${quem}.`
      : `Com esses valores, o kit levaria <b>${cic} ciclos</b> para se pagar ${quem}: <b>mais que a vida útil de referência</b> (36 ciclos). Aqui não compensa.`;
    const pos = Math.min(ciclos / 36, 1) * 100, marca = $('r-marca');
    $('r-fill').style.width = pos + '%'; marca.style.left = pos + '%';
    marca.classList.toggle('alem', ciclos > 36);
    marca.classList.toggle('borda-d', pos > 78); marca.classList.toggle('borda-e', pos < 22);
    $('r-marca-txt').textContent = ciclos > 36 ? 'além de 36' : 'se paga em ' + cic;
    $('r-linha').setAttribute('aria-label', `Linha do tempo: se paga em ${cic} ciclos, de 36 de vida útil de referência`);
    $('r-gasto').textContent = brl(gasto); $('r-kit').textContent = brl(kit);
    const put = (id, v) => {
      const e = $(id);
      e.textContent = (v >= 1 ? '+ ' : '') + brl0(v) + (Math.abs(v) < 1 ? ' (empate)' : v < 0 ? ' (ainda não se pagou)' : ' de economia');
      e.className = Math.abs(v) < 1 ? '' : v < 0 ? 'neg' : 'pos';
    };
    put('r-12', s12); put('r-24', s24);
    $('r-lixo').textContent = `~${um(lixo)} kg (${Math.round(n * sub * a)} absorventes)`;
  }
  Object.values(sl).forEach(i => i.addEventListener('input', calcula)); calcula();

  /* ---------- 12 cenários (mesma fórmula do estudo) ---------- */
  const perfis = [[20, .53], [20, .75], [33, .53], [33, .75]], precos = [50.99, 80.40, 99];
  let html = '', d = 0;
  perfis.forEach(([n, p]) => {
    html += `<div role="row"><span role="rowheader" class="cen-perfil">${n} por ciclo<small>a ${brl(p)} cada</small></span>`;
    precos.forEach(c => {
      const ev = n * p, kit = 3 * c, cic = kit / ev, s12 = ev * 12 - kit, s24 = ev * 24 - kit;
      const cls = cic <= 12.05 ? 'ok' : cic <= 24 ? 'meio' : 'longe', ic = cls === 'ok' ? 'ok' : cls === 'meio' ? 'quase' : 'x';
      const t = `${n} absorventes por ciclo a ${brl(p)}, calcinha a ${brl(c)}: se paga em ${um(cic)} ciclos. Saldo em 12 meses: ${brl0(s12)}; em 24 meses: ${brl0(s24)}.`;
      html += `<span role="cell" class="cel ${cls}" title="${t}" aria-label="${t}" style="transition-delay:${(d++) * 60}ms"><span>${ico(ic)}${um(cic)}</span><small>12m: ${brl0(s12)}</small></span>`;
    });
    html += '</div>';
  });
  $('cen-linhas').innerHTML = html;
})();
