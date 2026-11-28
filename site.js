/* Bonjour Dona Helena: comportamento da página  */
(function () {
  'use strict';
  var H = document.documentElement;
  var rm = H.classList.contains('rm');
  var SITE = window.SITE = window.SITE || { state: {} };
  var S = SITE.state;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var celular = function () { return matchMedia('(max-width: 900px)').matches; };
  var temGsap = !!(window.gsap && window.ScrollTrigger);

  /* ---------- WhatsApp com mensagem pronta ---------- */
  var WA = '5511959072838';
  var MSG = {
    geral: 'Olá, Bonjour Dona Helena! Vi o site e gostaria de fazer um pedido.',
    cardapio: 'Olá, Bonjour Dona Helena! Vi o site e gostaria de ver o cardápio de pizzas, lanches e almoço.',
    bolo: 'Olá, Bonjour Dona Helena! Gostaria de encomendar um bolo. Quais sabores e tamanhos vocês têm?',
    vegano: 'Olá, Bonjour Dona Helena! Quais opções veganas e sem lactose vocês têm hoje?'
  };
  $$('[data-wa]').forEach(function (a) {
    a.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(MSG[a.dataset.wa] || MSG.geral);
  });

  /* ---------- ondas entre as seções: a borda do selo com o pesponto ---------- */
  function caminhoOnda(w, h, n, desloc) {
    var lam = w / n, mid = h * 0.52, amp = Math.min(12, h * 0.22), pts = [];
    for (var x = 0; x <= w + 0.1; x += 3) pts.push([x, mid + amp * Math.cos(2 * Math.PI * x / lam) - desloc]);
    return pts;
  }
  function desenhaOndas() {
    $$('.onda').forEach(function (el) {
      var w = el.clientWidth, h = el.clientHeight;
      if (!w) return;
      var n = Math.max(5, Math.round(w / (celular() ? 72 : 108)));
      var borda = caminhoOnda(w, h, n, 0);
      var fill = 'M0 0H' + w + 'V' + borda[borda.length - 1][1].toFixed(1);
      for (var i = borda.length - 1; i >= 0; i--) fill += 'L' + borda[i][0].toFixed(1) + ' ' + borda[i][1].toFixed(1);
      fill += 'Z';
      var linha = caminhoOnda(w, h, n, 11).map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('');
      var claro = /papel|creme/.test(el.getAttribute('style') || '');
      var cor = claro && /--a:var\(--(papel|creme)/.test(el.getAttribute('style')) ? '#a98140' : '#d2ae68';
      el.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none"><path d="' + fill + '" style="fill:var(--a)"/>' +
        '<path d="' + linha + '" fill="none" stroke="' + cor + '" stroke-width="2.4" stroke-linecap="round" stroke-dasharray=".1 7.5"/></svg>';
    });
  }
  desenhaOndas();

  /* ---------- pesponto nas fotos (todas 4:5) ---------- */
  $$('.foto').forEach(function (f, k) {
    var id = 'pp' + k;
    f.insertAdjacentHTML('beforeend',
      '<svg class="pp" viewBox="0 0 400 500" aria-hidden="true"><defs><mask id="' + id + '" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="500">' +
      '<rect class="pp-m" x="13" y="13" width="374" height="474" rx="24" pathLength="100"/></mask></defs>' +
      '<rect class="pp-l" x="13" y="13" width="374" height="474" rx="24" mask="url(#' + id + ')"/></svg>');
  });
  if ('IntersectionObserver' in window) {
    var ioFoto = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var alvo = e.target.id === 'giro' ? $$('.foto', e.target) : [e.target];
        alvo.forEach(function (f) { f.classList.add('cosido'); });
        ioFoto.unobserve(e.target);
      });
    }, { threshold: 0.3 });
    $$('.foto').forEach(function (f) { if (!f.closest('#giro')) ioFoto.observe(f); });
    ioFoto.observe($('#giro'));
  } else $$('.foto').forEach(function (f) { f.classList.add('cosido'); });

  /* ---------- topo ---------- */
  var topo = $('#topo');
  function marcaTopo() { topo.classList.toggle('rolou', (window.scrollY || 0) > 8); }
  addEventListener('scroll', marcaTopo, { passive: true }); marcaTopo();

  /* ---------- rolagem suave + GSAP ---------- */
  var lenis = null;
  if (temGsap) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    if (window.Lenis && !rm) {
      lenis = new Lenis({ lerp: 0.09 });
      ScrollTrigger.addEventListener('refresh', function () { lenis.resize(); });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    }
  }
  SITE.lenis = lenis;

  function irPara(alvo) {
    var off = -(topo.offsetHeight + 20);
    if (alvo.id === 'inicio') off = 0;
    else if (alvo.tagName === 'SECTION') {
      // rente ao título: mira o rótulo da seção, não o respiro nem as fotos que vêm antes dele no celular
      var rotulo = alvo.querySelector('.selinho, .oi, h2');
      if (rotulo) alvo = rotulo;
    }
    // posição sem as transformações das entradas (offsetTop ignora o translateY ainda pendente)
    var y = 0, el = alvo;
    while (el) { y += el.offsetTop; el = el.offsetParent; }
    y = Math.max(0, y + off);
    if (lenis) lenis.scrollTo(y, { duration: 1.4 });
    else window.scrollTo({ top: y, behavior: rm ? 'auto' : 'smooth' });
  }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href').slice(1);
      var alvo = id && document.getElementById(id);
      if (!alvo) return;
      e.preventDefault();
      if (menu.classList.contains('aberto')) fechaMenu(false);
      irPara(alvo);
      if (id === 'conteudo') { alvo.setAttribute('tabindex', '-1'); alvo.focus({ preventScroll: true }); }
    });
  });

  /* ---------- menu do celular: círculo que cresce do botão ---------- */
  var menu = $('#menu'), menuBtn = $('#menu-btn'), menuFechar = $('#menu-fechar');
  function abreMenu() {
    var r = menuBtn.getBoundingClientRect();
    menu.style.setProperty('--mx', (r.left + r.width / 2) + 'px');
    menu.style.setProperty('--my', (r.top + r.height / 2) + 'px');
    menu.inert = false; menu.classList.add('aberto');
    menuBtn.setAttribute('aria-expanded', 'true');
    if (lenis) lenis.stop();
    setTimeout(function () { menuFechar.focus(); }, 60);
  }
  function fechaMenu(voltarFoco) {
    menu.classList.remove('aberto'); menu.inert = true;
    menuBtn.setAttribute('aria-expanded', 'false');
    if (lenis) lenis.start();
    if (voltarFoco !== false) menuBtn.focus();
  }
  menuBtn.addEventListener('click', abreMenu);
  menuFechar.addEventListener('click', function () { fechaMenu(); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('aberto')) fechaMenu(); });
  matchMedia('(min-width: 901px)').addEventListener('change', function (e) { if (e.matches && menu.classList.contains('aberto')) fechaMenu(false); });

  /* ---------- giratória de bolos (cilindro 3D em CSS) ---------- */
  var cil = $('#cil'), giro = $('#giro'), cards = $$('.foto', cil);
  var G = { scroll: 0, user: 0, atual: 0, vis: false };
  SITE.giro = G;
  function pintaGiro() {
    cil.style.setProperty('--rot', G.atual.toFixed(2) + 'deg');
    cards.forEach(function (c, i) {
      var a = (i * 36 + G.atual) * Math.PI / 180;
      c.style.setProperty('--sombra', (0.62 * (1 - Math.max(0, Math.cos(a)))).toFixed(3));
    });
  }
  var estiloSombra = document.createElement('style');
  estiloSombra.textContent = '.cil .foto::before{content:"";position:absolute;inset:0;background:#1d1d1f;opacity:var(--sombra,0);z-index:2;pointer-events:none}';
  document.head.appendChild(estiloSombra);
  function passoGiro() {
    if (!G.vis) return;
    var alvo = G.scroll + G.user;
    var d = alvo - G.atual;
    if (Math.abs(d) < 0.01) { if (G.atual !== alvo) { G.atual = alvo; pintaGiro(); } return; }
    G.atual += rm ? d : d * 0.12;
    pintaGiro();
  }
  pintaGiro();
  new IntersectionObserver(function (es) { G.vis = es[0].isIntersecting; }, { rootMargin: '100px' }).observe(giro);
  if (temGsap) gsap.ticker.add(passoGiro);
  else (function loop() { passoGiro(); requestAnimationFrame(loop); })();

  function giraPara(delta) {
    var base = Math.round((G.scroll + G.user) / 36) * 36 + delta;
    var novo = base - G.scroll;
    if (temGsap && !rm) gsap.to(G, { user: novo, duration: 0.7, ease: 'power3.out' });
    else G.user = novo;
  }
  $('#giro-ant').addEventListener('click', function () { giraPara(36); });
  $('#giro-prox').addEventListener('click', function () { giraPara(-36); });
  giro.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { giraPara(36); e.preventDefault(); }
    if (e.key === 'ArrowRight') { giraPara(-36); e.preventDefault(); }
  });
  (function arrastar() {
    var x0 = null, u0 = 0, moveu = false;
    giro.style.touchAction = 'pan-y';
    giro.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      x0 = e.clientX; u0 = G.user; moveu = false;
      if (temGsap) gsap.killTweensOf(G);
    });
    addEventListener('pointermove', function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0;
      if (Math.abs(dx) > 6) moveu = true;
      G.user = u0 + dx * 0.32;
    });
    addEventListener('pointerup', function () {
      if (x0 === null) return;
      x0 = null;
      if (moveu) giraPara(0);
    });
    addEventListener('pointercancel', function () { x0 = null; });
  })();

  /* ---------- abertura: o pesponto costura o selo ---------- */
  function selo(R, a, n, passos) {
    var d = '';
    for (var k = 0; k <= passos; k++) {
      var t = k / passos * Math.PI * 2 - Math.PI / 2;
      var r = R + a * Math.cos(n * (t + Math.PI / 2));
      d += (k ? 'L' : 'M') + (160 + r * Math.cos(t)).toFixed(2) + ' ' + (160 + r * Math.sin(t)).toFixed(2);
    }
    return d + 'Z';
  }
  var dSelo = selo(150, 5, 12, 480);
  $('#abre-p').setAttribute('d', dSelo);
  $('#abre-mp').setAttribute('d', dSelo);
  (function ondaPe() {
    var w = 1200, h = 46, n = 14, pts = [];
    for (var x = 0; x <= w; x += 6) pts.push([x, 18 + 12 * Math.cos(2 * Math.PI * x / (w / n))]);
    var d = 'M0 0H' + w + 'V' + pts[pts.length - 1][1];
    for (var i = pts.length - 1; i >= 0; i--) d += 'L' + pts[i][0] + ' ' + pts[i][1].toFixed(1);
    var sv = $('.onda-pe');
    sv.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    sv.innerHTML = '<path d="' + d + 'Z" fill="#2f2f31"/>';
  })();

  function fimAbertura() {
    H.classList.remove('intro');
    try { sessionStorage.setItem('bdh-abertura', '1'); } catch (e) {}
    if (lenis) lenis.start();
    S.introDone = true;
    dispatchEvent(new Event('bdh:intro'));
    if (temGsap) ScrollTrigger.refresh();
  }

  function heroEntra() {
    if (!temGsap || rm) return;
    gsap.to('.hero .ent', { opacity: 1, y: 0, duration: 0.95, stagger: 0.08, ease: 'power3.out' });
  }

  var tlAbre = null, querPular = false, pulando = false;
  function pularAbertura(e) {
    if (!H.classList.contains('intro')) return;
    if (e && (e.pointerType === 'touch' || e.pointerType === 'pen')) {
      var engole = function (ev) { ev.preventDefault(); ev.stopPropagation(); };
      addEventListener('click', engole, true);
      setTimeout(function () { removeEventListener('click', engole, true); }, 700);
    }
    if (!tlAbre) { querPular = true; return; }
    pulando = true; tlAbre.progress(1); pulando = false;
  }

  if (H.classList.contains('intro')) {
    if (!temGsap) { H.classList.remove('intro'); S.introDone = true; }
    else {
      window.__introOK = true;
      if (lenis) lenis.stop();
      ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (ev) {
        addEventListener(ev, pularAbertura, { passive: true, once: false });
      });
      var imgSelo = $('.abre-selo img'), comecou = false;
      var comecar = function () {
        if (comecou) return; comecou = true;
        tlAbre = gsap.timeline({ onComplete: function () { fimAbertura(); } });
        tlAbre
          .to('#abre-mp', { attr: { 'stroke-dashoffset': 0 }, duration: 1.0, ease: 'power1.inOut' }, 0.1)
          .fromTo('.abre-selo img', { opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.6)' }, 0.62)
          .fromTo('.abre-oi', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 0.9)
          .to('.abre-dica', { opacity: 0, duration: 0.3 }, 1.35)
          .add(function () { if (!pulando) dispatchEvent(new Event('bdh:pre')); }, 1.3)
          .add(heroEntra, 1.55)
          .to('#abre', { yPercent: -112, duration: 0.8, ease: 'power3.inOut' }, 1.6);
        SITE.abertura = tlAbre;
        if (querPular) { pulando = true; tlAbre.progress(1); pulando = false; }
      };
      if (imgSelo.complete && imgSelo.naturalWidth) comecar();
      else { imgSelo.addEventListener('load', comecar, { once: true }); setTimeout(comecar, 900); }
    }
  } else {
    S.introDone = true;
    heroEntra();
  }

  /* ---------- animações com a rolagem ---------- */
  if (temGsap) {
    if (!rm) {
      ScrollTrigger.batch('.rv', {
        start: 'top 88%', once: true,
        onEnter: function (b) { gsap.to(b, { opacity: 1, y: 0, duration: 0.9, stagger: 0.09, ease: 'power3.out', overwrite: 'auto' }); }
      });
      // a giratória gira enquanto a seção passa pela tela
      ScrollTrigger.create({
        trigger: '#giro', start: 'top bottom', end: 'bottom top',
        onUpdate: function (s) { G.scroll = -s.progress * 252; }
      });
    }
    ScrollTrigger.sort(); ScrollTrigger.refresh();
    addEventListener('load', function () { ScrollTrigger.sort(); ScrollTrigger.refresh(); });
  }

  var tRes;
  addEventListener('resize', function () {
    clearTimeout(tRes);
    tRes = setTimeout(desenhaOndas, 120);
  });

  if (temGsap) window.__animOK = true;
  else H.classList.remove('js'); // sem GSAP: tudo aparece pronto
})();
