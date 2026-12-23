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

  // HERO: vidro canelado. As caneluras (as mesmas da coluna da logo) deformam a foto e se abrem.
  const pilhas = $$('.pilha');
  const texto = (i) => pilhas.forEach((p) => [...p.children].forEach((c, k) => c.classList.toggle('on', k === i)));
  const cv = $('.palco canvas');
  const FOTOS = [['img/h1.webp', .47], ['img/h2.webp', .52], ['img/h3.webp', .5]];
  const gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (gl) {
    const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const FS = `precision highp float;
uniform vec2 R;uniform float F,L,P,O,T,N;uniform sampler2D A,B;uniform vec2 Ia,Ib;
float mir(float x){x=mod(x,2.);return x>1.?2.-x:x;}
float lum(vec3 c){return dot(c,vec3(.32,.56,.12));}
float foto(sampler2D S,vec2 I,vec2 q){return lum(texture2D(S,vec2(mir(q.x/I.x+I.y),clamp((q.y-N)/(1.-N),0.,1.))).rgb);}
void main(){
 vec2 f=gl_FragCoord.xy;float y=1.-f.y/R.y;
 float cx=f.x-R.x*.5;
 float cel=floor(cx/F),u=fract(cx/F)-.5;
 float mid=(cel+.5)*F, d=abs(mid)/(R.x*.5);
 float lado=smoothstep(L-.03,L+.05,d);
 // onda de lâminas: fecha das bordas para o centro e abre do centro para as bordas
 float fe=smoothstep(d*-.6+.4,d*-.6+.62,P*1.1)*(1.-smoothstep(.55+d*.4,.78+d*.4,P*1.1+.02));
 float intro=1.-smoothstep(d*.5,d*.5+.5,O);
 float a=max(lado,max(fe,intro));
 float curva=u*(1.+2.6*u*u*4.);
 float des=curva*F*3.2*a;
 vec2 q=vec2((cx+des-u*F*a*.4)/(R.y*(1.-N)),y);
 float m=smoothstep(.46,.56,P);
 float va=foto(A,Ia,q),vb=foto(B,Ib,q),v=mix(va,vb,m);
 v=smoothstep(.02,.95,v);
 v=mix(v,.46,lado*(.35+.35*smoothstep(L,1.,d)));
 vec3 c=mix(vec3(.031,.063,.133),vec3(.90,.93,.965),v);
 float esc=mix(1.,.34,lado);
 c=mix(vec3(.031,.063,.133),c,esc);
 // relevo de cada canelura e filete de ouro na aresta
 float som=1.-a*.42*smoothstep(.12,.5,abs(u));
 c*=som;
 float br=smoothstep(.20,.0,abs(u+.24))*a*.10*(.75+.25*sin(T*.5+cel*.55));
 c+=br*vec3(.75,.85,1.);
 float ar=smoothstep(1.6/F,.0,.5-abs(u))*a;
 c=mix(c,vec3(.81,.663,.298),ar*(.34+.26*sin(T*.45+cel*.5)));
 gl_FragColor=vec4(c,1.);}`;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
      const U = {}; ['R', 'F', 'L', 'P', 'O', 'T', 'N', 'A', 'B', 'Ia', 'Ib'].forEach((k) => U[k] = gl.getUniformLocation(pr, k));
      gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1);
      const tex = []; let W = 0, H = 0, estreito = false;
      const mede = () => {
        const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
        estreito = innerWidth <= 760; W = cv.width = Math.round(r.width * dpr); H = cv.height = Math.round(r.height * dpr); gl.viewport(0, 0, W, H);
        const n = estreito ? 14 : Math.max(24, Math.round(r.width / 46 / 2) * 2);   // número par: uma aresta no eixo, simétrico
        gl.uniform2f(U.R, W, H); gl.uniform1f(U.N, Math.min(.12, (estreito ? 34 : 58) / r.height)); gl.uniform1f(U.F, W / n);
        // no computador o centro nítido acompanha a altura do palco; no celular sobram 2 lâminas de cada lado
        gl.uniform1f(U.L, estreito ? .72 : Math.min(.62 * innerHeight, .42 * innerWidth) / r.width);
      };
      const carrega = ([u, c]) => new Promise((ok, er) => { const im = new Image(); im.onload = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v)); ok({ t, r: im.width / im.height, c }); }; im.onerror = er; im.src = u; });
      const desenha = (i, j, P, O, T) => {
        const a = tex[i], b = tex[j] || a;
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b.t);
        gl.uniform2f(U.Ia, a.r, a.c); gl.uniform2f(U.Ib, b.r, b.c); gl.uniform1f(U.P, P); gl.uniform1f(U.O, O); gl.uniform1f(U.T, T);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      let i = 0, visivel = true, t0 = 0, troca = 0, ult = 0, sujo = true;
      const INTRO = 1500, DUR = 1700, PAUSA = 5200;
      const quadro = (t) => {
        requestAnimationFrame(quadro);
        if (!visivel || document.hidden) { if (troca) troca += t - ult; ult = t; return; }
        if (!t0) { t0 = t; troca = t + INTRO + PAUSA - 900; }
        const O = Math.min(1, (t - t0) / INTRO), oe = O * (2 - O);
        const pronto = tex.length === FOTOS.length;
        let P = Math.max(0, Math.min(1, (t - troca) / DUR)); if (!pronto) { P = 0; if (t > troca) troca = t; }
        const j = (i + 1) % FOTOS.length;
        if (P > .3 && quadro.txt !== j) { quadro.txt = j; texto(j); }
        const move = O < 1 || P > 0;
        // parado: no celular não redesenha; no computador a luz das arestas anda a ~20 quadros por segundo
        if (move || sujo || (!estreito && t - ult > 50)) { desenha(i, j, P, oe, t / 1000); ult = t; sujo = false; }
        else if (estreito) ult = t;
        if (P >= 1) { i = j; troca = t + PAUSA; sujo = true; }
      };
      carrega(FOTOS[0]).then(async (x) => {
        tex.push(x); mede(); desenha(0, 0, 0, calmo ? 1 : 0, 0); cv.classList.add('ok'); $('.poster').style.visibility = 'hidden';
        let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { mede(); sujo = true; if (calmo) desenha(0, 0, 0, 1, 0); }, 60); });
        cv.addEventListener('webglcontextlost', () => { cv.classList.remove('ok'); $('.poster').style.visibility = ''; });
        if (calmo) return;
        new IntersectionObserver((e) => { visivel = e[0].isIntersecting; sujo = true; }).observe(cv);
        requestAnimationFrame(quadro);
        for (const f of FOTOS.slice(1)) tex.push(await carrega(f));
      }).catch(() => {});
    }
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
