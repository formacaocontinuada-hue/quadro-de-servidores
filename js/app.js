/*
  QUADRO DE SERVIDORES — o "motor": rotas, menu ☰, cliques.
  Duas formas de entrar, cada uma com o seu menu:
   - escola: equipe gestora (a mesma entrada da Área da Escola: escola → código → quem está usando);
   - professor: e-mail @professor → código.
  Toda tela tem o caminho "Início › ..." e o botão Voltar (ida e volta).
*/
(function (AF) {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const { esc, iniciais, D } = AF;
  const DIA = 864e5;

  // Escola: a mesma lembrança de aparelho da Área da Escola (o mesmo site), então quem já entrou lá não precisa entrar de novo
  AF.acesso = AF.ler('ae-acesso');
  if (AF.acesso && !(AF.acesso.ate > Date.now())) { AF.acesso = null; AF.gravar('ae-acesso', null); }
  if (AF.acesso) D.escola = AF.acesso.nome;
  AF.usuario = AF.acesso ? AF.ler('ae-usuario') : null;
  if (AF.usuario && AF.modoTeste !== false && !D.equipe.some((f) => f.id === AF.usuario.id)) AF.usuario = null; // com o Apps Script, a conferência é no api.js
  // Professor: lembrança própria deste aparelho
  AF.prof = AF.ler('qs-professor');
  if (AF.prof && !(AF.prof.ate > Date.now() && D.perfilProfessor[AF.prof.p])) { AF.prof = null; AF.gravar('qs-professor', null); }

  AF.modo = () => (AF.prof ? 'professor' : (AF.acesso && AF.usuario ? 'escola' : ''));

  // Privacidade e Acessibilidade ficam só no rodapé (não no menu)
  const CENTRAL = 'https://formacaocontinuada-hue.github.io/central-certificados-semec/';
  const LINKS_RODAPE = '<nav aria-label="Rodapé"><a href="' + CENTRAL + 'politica-privacidade.html">Política de Privacidade</a><a href="' + CENTRAL + 'acessibilidade.html">Acessibilidade</a></nav>';
  const RODAPE = '<footer class="site-footer"><strong>Portal SEMEC</strong><span>Secretaria Municipal de Educação de Tangará da Serra</span>' + LINKS_RODAPE + '</footer>';
  const RODAPE_ENTRADA = '<footer class="site-footer af-rodape-entrada"><span>Portal SEMEC — Secretaria Municipal de Educação de Tangará da Serra</span>' + LINKS_RODAPE + '</footer>';

  function rota() {
    const partes = (location.hash || '#/inicio').replace(/^#\/?/, '').split('/').filter(Boolean);
    const modo = AF.modo();
    if (!modo) return { tela: 'entrada', partes: [] };
    const nome = partes[0] || 'inicio';
    const T = modo === 'professor' ? AF.TELAS_PROF : AF.TELAS;
    return T[nome] ? { tela: nome, partes, T } : { tela: 'inicio', partes: ['inicio'], T };
  }

  AF.desenhar = function (manterLugar) {
    const r = rota(); const modo = AF.modo();
    let t;
    try { t = (r.T || AF.TELAS)[r.tela](r.partes); } catch (e) {
      console.error(e);
      t = { titulo: 'Ops', caminho: [['Ops']], html: AF.guia('erro', 'Algo deu errado nesta tela. <a href="#/inicio">Voltar para o Início</a>.') };
    }
    const entrada = !!t.entrada;
    document.body.classList.toggle('auth-page', entrada);
    document.body.dataset.modo = modo || 'entrada';
    $('topo').hidden = entrada;
    $('conteudo').className = entrada ? 'auth-main' : 'main';
    if (entrada) {
      $('tela').className = ''; $('tela').innerHTML = t.html + RODAPE_ENTRADA;
    } else {
      $('tela').className = 'content';
      const caminho = '<nav class="af-caminho" aria-label="Você está em">' +
        (r.tela !== 'inicio' ? '<a class="af-voltar" href="#" data-acao="voltar">‹ Voltar</a>' : '') +
        '<a href="#/inicio">Início</a>' + (t.caminho || []).map((c) => ' › ' + (c[1] ? '<a href="' + c[1] + '">' + esc(c[0]) + '</a>' : '<span>' + esc(c[0]) + '</span>')).join('') + '</nav>';
      $('tela').innerHTML = caminho + t.html + RODAPE;
      $('tituloTela').textContent = t.titulo;
      const quem = modo === 'professor' ? D.perfilProfessor[AF.prof.p] : AF.usuario;
      const foto = modo === 'professor' ? AF.fotoProfessor() : '';
      $('quemIni').textContent = foto ? '' : iniciais(quem.nome);
      $('quemIni').style.backgroundImage = foto ? 'url("' + foto + '")' : '';
      $('quemNome').textContent = modo === 'professor' ? quem.nome.split(' ')[0] + ' ' + quem.nome.split(' ').slice(-1) : quem.nome;
      $('quemIlha').textContent = modo === 'professor' ? 'Meu perfil formativo' : D.escola;
      $('quemLink').href = modo === 'professor' ? '#/meus-dados' : '#/inicio';
      $('menuArea').textContent = modo === 'professor' ? 'Meu perfil formativo' : 'Quadro de servidores';
      $('caminhoTopo').textContent = modo === 'professor' ? 'Portal SEMEC / Meu perfil formativo' : 'Portal SEMEC / Área da Escola / Quadro de servidores';
      document.querySelectorAll('#menu-lateral [data-lugar]').forEach((a) => {
        const doModo = !a.closest('[data-modo]') || a.closest('[data-modo]').dataset.modo === modo;
        if (doModo && a.dataset.lugar === (t.lugar || r.tela)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
    }
    document.title = t.titulo + ' | ' + (modo === 'professor' ? 'Meu perfil formativo' : 'Quadro de servidores');
    if (t.depois) t.depois();
    if (!manterLugar) { window.scrollTo(0, 0); $('conteudo').focus({ preventScroll: true }); }
  };

  /* Menu ☰ (mesmo comportamento do Portal) */
  const menu = $('menu-lateral');
  const botaoMenu = document.querySelector('.menu-toggle');
  const fundo = document.querySelector('.backdrop');
  function abrirMenu() {
    menu.classList.add('is-open'); menu.removeAttribute('inert'); fundo.hidden = false;
    document.body.classList.add('menu-open'); botaoMenu.setAttribute('aria-expanded', 'true');
    const primeiro = menu.querySelector('.nav-group:not([hidden]) a, .nav-group:not([hidden]) button'); if (primeiro) primeiro.focus();
  }
  function fecharMenu(devolverFoco) {
    if (!menu.classList.contains('is-open')) return;
    menu.classList.remove('is-open'); menu.setAttribute('inert', ''); fundo.hidden = true;
    document.body.classList.remove('menu-open'); botaoMenu.setAttribute('aria-expanded', 'false');
    if (devolverFoco) botaoMenu.focus();
  }
  botaoMenu.addEventListener('click', abrirMenu);
  document.querySelectorAll('[data-menu-close]').forEach((b) => b.addEventListener('click', () => fecharMenu(true)));
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') fecharMenu(true); });
  menu.addEventListener('click', (ev) => { if (ev.target.closest('a, button')) fecharMenu(false); });
  $('marcaMenu').src = AF.PORTAL + 'assets/marca/emblema-portal-semec.webp';
  $('linkPortal').href = AF.PORTAL + 'index.html';
  if (!location.hostname.endsWith('github.io')) $('linkEscola').href = 'https://formacaocontinuada-hue.github.io/area-da-escola/';

  /* Ações gerais */
  AF.ACOES.voltar = () => { if (history.length > 1) history.back(); else location.hash = '#/inicio'; };
  AF.ACOES.trocar = () => { AF.gravar('ae-usuario', null); AF.usuario = null; location.hash = '#/inicio'; AF.desenhar(); };
  AF.ACOES.sairAparelho = () => {
    if (AF.api) AF.api('entrada.sair').catch(() => {});
    if (AF.modo() === 'professor') { AF.gravar('qs-professor', null); AF.prof = null; }
    else { AF.gravar('ae-acesso', null); AF.gravar('ae-usuario', null); AF.acesso = null; AF.usuario = null; }
    AF.estado.entrada = { passo: 'quem' }; location.hash = '#/inicio'; AF.desenhar();
  };

  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-acao]');
    if (!el) return;
    const fn = AF.ACOES[el.dataset.acao];
    if (!fn) return;
    ev.preventDefault();
    fn(el, ev);
  });
  document.addEventListener('input', (ev) => {
    const el = ev.target;
    if (el.dataset.filtra) {
      const termo = el.value.trim().toLowerCase();
      document.querySelectorAll('#' + el.dataset.filtra + ' [data-busca]').forEach((x) => { x.hidden = termo && !x.dataset.busca.includes(termo); });
      return;
    }
    if (el.dataset.mascara && AF.MASCARAS && AF.MASCARAS[el.dataset.mascara]) el.value = AF.MASCARAS[el.dataset.mascara](el.value);
  });
  document.addEventListener('change', (ev) => {
    const fn = ev.target.dataset && AF.MUDANCAS[ev.target.dataset.muda];
    if (fn) fn(ev.target);
  });
  window.addEventListener('hashchange', () => AF.desenhar());

  // Com o Apps Script ligado, os dados chegam antes da primeira tela (no teste, já estão no exemplo)
  (AF.preparar ? AF.preparar() : Promise.resolve()).then(() => AF.desenhar(), (e) => { console.error(e); AF.desenhar(); AF.aviso((e && e.message) || 'Não consegui carregar agora. Tente de novo.'); });
})(window.AF);
