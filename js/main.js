(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // topo
  const topo = $('.topo'), hero = $('.hero'), abre = $('.abre');
  const rola = () => topo.classList.toggle('passou', scrollY > hero.offsetHeight - 90);
  addEventListener('scroll', rola, { passive: true }); rola();
  const menu = (v) => { topo.classList.toggle('aberto', v); abre.setAttribute('aria-expanded', v); abre.textContent = v ? 'Fechar' : 'Menu'; document.body.style.overflow = v ? 'hidden' : ''; };
  abre.addEventListener('click', () => menu(!topo.classList.contains('aberto')));
  $$('.topo nav a').forEach((a) => a.addEventListener('click', () => menu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') menu(false); });

  // entrada ao rolar
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.sobe').forEach((e) => io.observe(e));

  // HERO: o marca-texto passa no que importa, o juridiquês some e as palavras marcadas formam a frase
  const cenas = $$('.cena'), bts = $$('.assuntos button');
  const EASE = 'cubic-bezier(.16,.84,.32,1)', MOLA = 'cubic-bezier(.5,.02,.12,1)';
  const parte = (el) => {   // cada palavra vira um <i>, sem mexer nos espaços
    [...el.childNodes].forEach((n) => {
      if (n.nodeType !== 3) return parte(n);
      const f = document.createDocumentFragment();
      n.data.split(/([ \n]+)/).forEach((g) => {
        if (!g) return; if (/^\s+$/.test(g)) return f.append(' ');
        const ws = g.split('\u00a0'), cx = ws.length > 1 ? document.createElement('span') : f; if (cx !== f) { cx.className = 'junto'; f.append(cx); }
        ws.forEach((w, k) => { if (k) cx.append(' '); const i = document.createElement('i'); i.textContent = w; cx.append(i); });
      });
      n.replaceWith(f);
    });
  };
  const C = cenas.map((c) => {
    const jur = $('.jur', c), cla = $('.cla', c); parte(jur); parte(cla);
    return { c, jur, cla, faixa: $('.cla>span', c), marcas: $$('b', jur), fica: $$('b i', jur), some: $$('i', jur).filter((i) => !i.closest('b')), pal: $$('i', cla) };
  });
  let atual = 0, vez = 0, visivel = true, anim = [];
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const A = (el, k, o) => { const a = el.animate(k, { fill: 'both', easing: EASE, ...o }); anim.push(a); return a; };
  const mostra = (i) => {
    anim.forEach((a) => a.cancel()); anim = [];
    C.forEach((x, k) => { x.c.classList.toggle('on', k === i); x.c.classList.remove('fim'); });
    bts.forEach((b, k) => { b.setAttribute('aria-pressed', k === i); b.classList.remove('anda'); });
    atual = i;
  };
  const toca = async (i, ler, segue) => {
    const eu = ++vez, x = C[i], vivo = () => eu === vez;
    mostra(i);
    const LER = ler, MARCA = 330, TOTAL = LER + x.marcas.length * MARCA + 1000 + 3600;
    if (segue) { bts[i].style.setProperty('--d', TOTAL + 'ms'); void bts[i].offsetWidth; bts[i].classList.add('anda'); }
    if (LER > 700) A(x.jur, [{ opacity: 0 }, { opacity: 1 }], { duration: 380 });
    await espera(LER); if (!vivo()) return;
    x.marcas.forEach((m, k) => A(m, [{ backgroundSize: '0 100%' }, { backgroundSize: '100% 100%' }], { duration: MARCA + 60, delay: k * MARCA, easing: 'cubic-bezier(.45,.1,.3,1)' }));
    await espera(x.marcas.length * MARCA + 60); if (!vivo()) return;
    x.some.forEach((w, k) => A(w, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: (k * 53) % 170, easing: 'linear' }));
    await espera(190); if (!vivo()) return;
    const de = x.fica.map((w) => w.getBoundingClientRect()), pa = x.pal.map((w) => w.getBoundingClientRect());
    const s = parseFloat(getComputedStyle(x.jur).fontSize) / parseFloat(getComputedStyle(x.cla).fontSize);
    x.fica.forEach((w) => A(w, [{ opacity: 0 }, { opacity: 0 }], { duration: 1 }));
    x.marcas.forEach((m) => A(m, [{ backgroundColor: 'transparent', backgroundSize: '100% 100%', backgroundPosition: '100% 50%' }, { backgroundSize: '0 100%', backgroundPosition: '100% 50%' }], { duration: 320 }));
    A(x.cla, [{ opacity: 1 }, { opacity: 1 }], { duration: 1 });
    A(x.faixa, [{ backgroundSize: '0 34%' }, { backgroundSize: '100% 34%' }], { duration: 560, delay: 900, easing: 'cubic-bezier(.45,.1,.3,1)' });
    // primeiro as palavras se juntam em tamanho de texto, depois a frase inteira cresce: assim nenhuma passa por cima da outra
    const cx = (Math.min(...pa.map((r) => r.left)) + Math.max(...pa.map((r) => r.right))) / 2, cy = (Math.min(...pa.map((r) => r.top)) + Math.max(...pa.map((r) => r.bottom))) / 2;
    x.pal.forEach((w, k) => {
      const a = de[k], b = pa[k];
      A(w, [{ transform: `translate(${a.left - b.left}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${s})`, easing: MOLA }, { offset: .5, transform: `translate(${(cx - b.left) * (1 - s)}px,${(cy - b.top - b.height / 2) * (1 - s)}px) scale(${s})`, easing: MOLA }, { transform: 'none' }], { duration: 1050, easing: 'linear' });
      A(w, [{ opacity: 1 }, { opacity: .12, offset: .4 }, { opacity: .12, offset: .6 }, { opacity: 1 }], { duration: 500, easing: 'linear' });
    });
    await espera(1520); if (!vivo()) return;
    x.c.classList.add('fim'); anim.forEach((a) => a.cancel()); anim = [];
    if (!segue) return;
    await espera(Math.max(0, TOTAL - LER - x.marcas.length * MARCA - 1770)); if (!vivo()) return;
    while (!visivel || document.hidden) { await espera(400); if (!vivo()) return; }
    await A(x.cla, [{ opacity: 1 }, { opacity: 0 }], { duration: 240 }).finished.catch(() => {}); if (!vivo()) return;
    toca((i + 1) % C.length, 1500, true);
  };
  bts.forEach((b, k) => b.addEventListener('click', () => { if (calmo) { mostra(k); C[k].c.classList.add('fim'); } else toca(k, 900, false); }));
  if (calmo) C[0].c.classList.add('fim');
  else {
    new IntersectionObserver((e) => { visivel = e[0].isIntersecting; }).observe($('.cenas'));
    Promise.race([document.fonts.load('400 30px Marcellus'), espera(1200)]).then(() => toca(0, 420, true));
  }

  // dicionário
  const abas = $$('.termos button');
  const escolhe = (k, foco) => { abas.forEach((b, n) => { const s = n === k; b.setAttribute('aria-selected', s); b.tabIndex = s ? 0 : -1; $('#p' + n).classList.toggle('on', s); }); if (foco) abas[k].focus(); };
  abas.forEach((b, k) => { b.addEventListener('click', () => escolhe(k)); b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); escolhe((k + d + abas.length) % abas.length, true); } }); });

  // áreas → formulário
  $$('[data-area]').forEach((a) => a.addEventListener('click', () => { const r = $(`input[name=area][value="${a.dataset.area}"]`); if (r) r.checked = true; }));

  // formulário: sem WhatsApp público, copia a mensagem e abre o Direct
  const form = $('#form'), nome = $('#f-nome'), erro = $('.erro', form);
  const val = (n) => (form.querySelector(`input[name="${n}"]:checked`) || {}).value || '';
  nome.addEventListener('input', () => { if (nome.value.trim()) erro.hidden = true; });
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const n = nome.value.trim(); if (!n) { erro.hidden = false; nome.focus(); return; }
    const l = [`Olá, Dr. Fillipe! Sou ${n} e gostaria de uma orientação.`];
    const add = (r, v) => { if (v) l.push(`${r}: ${v}`); };
    add('Assunto', val('area')); add('Já existe processo', val('processo')); add('Cidade', $('#f-cidade').value.trim()); add('Melhor horário', $('#f-hora').value); add('O que aconteceu', $('#f-resumo').value.trim());
    l.push('(pedido enviado pelo site)');
    const msg = l.join('\n'); window.__msg = msg;
    let ok = true;
    try { await navigator.clipboard.writeText(msg); } catch (e) { const ta = document.createElement('textarea'); ta.value = msg; document.body.appendChild(ta); ta.select(); try { ok = document.execCommand('copy'); } catch (_) { ok = false; } ta.remove(); }
    const av = $('#aviso'); if (!ok) av.textContent = 'Não foi possível copiar a mensagem. Escreva o resumo direto no Direct.'; av.hidden = false;
    window.open('https://ig.me/m/filipemelo.adv', '_blank', 'noopener');
  });
})();
