(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // topo
  const topo = $('.topo'), hero = $('.hero'), abre = $('.abre');
  const rola = () => { topo.classList.toggle('rolou', scrollY > 4); topo.classList.toggle('passou', scrollY > hero.offsetHeight - 90); };
  addEventListener('scroll', rola, { passive: true }); rola();
  const menu = (v) => { topo.classList.toggle('aberto', v); abre.setAttribute('aria-expanded', v); abre.textContent = v ? 'Fechar' : 'Menu'; document.body.style.overflow = v ? 'hidden' : ''; };
  abre.addEventListener('click', () => menu(!topo.classList.contains('aberto')));
  $$('.topo nav a').forEach((a) => a.addEventListener('click', () => menu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') menu(false); });

  // entrada ao rolar
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.sobe').forEach((e) => io.observe(e));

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
