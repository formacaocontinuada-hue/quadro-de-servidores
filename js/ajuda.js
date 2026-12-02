/*
  AJUDA RÁPIDA — o Tangará no cantinho da tela.
  Respostas prontas, escritas pela equipe (sem inteligência artificial):
  funciona sem internet e nenhum dado sai do aparelho.
  Para mudar uma resposta, é só editar a lista PERGUNTAS.
*/
(function (AF) {
  'use strict';
  const { esc, mascote } = AF;
  const CONTATO = 'https://formacaocontinuada-hue.github.io/central-certificados-semec/entrar-em-contato.html?de=quadro';

  // lugares: em quais telas a pergunta aparece primeiro
  // quem: escola | professor (cada um vê as dúvidas do seu lado) · lugares: em quais telas a pergunta aparece primeiro
  const TODAS = [
    { id: 'incluir', quem: 'escola', p: 'Como incluo alguém que chegou na escola?', lugares: ['inicio', 'quadro', 'incluir'], chaves: 'incluir novo chegou servidor cpf cadastrar adicionar',
      r: '<ol><li>Toque em <b>Incluir servidor</b>.</li><li>Digite o <b>CPF</b>. Se a pessoa já tem cadastro, aparece o nome para conferir.</li><li>Escolha o cargo e o vínculo e toque em <b>Incluir no quadro</b>.</li></ol><p>O CPF não aparece em lugar nenhum depois.</p>', ir: '#/incluir' },
    { id: 'saiu', quem: 'escola', p: 'Alguém saiu da escola. O que faço?', lugares: ['quadro', 'revisar'], chaves: 'saiu sair saida tirar remover nao atua mais transferido',
      r: '<p>Abra a pessoa em <b>Quem atua na escola</b> e toque em <b>Marcar que não atua mais</b>. Nenhum motivo é pedido. O cadastro e os certificados dela continuam guardados.</p>', ir: '#/quadro' },
    { id: 'revisar', quem: 'escola', p: 'O que é a revisão do quadro?', lugares: ['inicio', 'revisar'], chaves: 'revisar revisao conferir bimestral dois meses',
      r: '<p>A cada <b>2 meses</b> a escola confere a lista: para cada pessoa, <b>Está aqui</b> ou <b>Saiu</b>. Quando todos estiverem conferidos, toque em <b>Revisão concluída</b>.</p>', ir: '#/revisar' },
    { id: 'foto', quem: 'escola', p: 'Como ponho a foto de um servidor?', lugares: ['quadro', 'carteiras'], chaves: 'foto fotografia tirar camera imagem recusar',
      r: '<p>Abra a pessoa e toque em <b>Tirar ou escolher a foto</b>. Ou mande o <b>formulário da carteira</b> para ela mandar pelo celular.</p><p>Rosto de frente, fundo claro, sem óculos escuros ou boné.</p>', ir: '#/quadro' },
    { id: 'carteira', quem: 'escola', p: 'Como emito e imprimo as carteiras?', lugares: ['inicio', 'carteiras'], chaves: 'carteira emitir imprimir cracha pdf folha papel',
      r: '<ol><li>Em <b>Fotos e carteiras</b>, toque em <b>Emitir</b>: sai a carteira de quem já tem foto.</li><li>Abra o PDF: são 4 carteiras por folha A4 deitada.</li><li>Antes, imprima a <b>página de teste</b> e confira a régua de 10 cm.</li></ol>', ir: '#/carteiras' },
    { id: 'form', quem: 'escola', p: 'Como funciona o formulário da carteira?', lugares: ['formulario', 'carteiras'], chaves: 'formulario link mensagem whatsapp resposta conferir',
      r: '<ol><li>Em <b>Formulário da carteira</b>, toque em <b>Copiar a mensagem pronta</b> e mande no grupo da escola.</li><li>Cada servidor responde pelo celular, com a foto.</li><li>As respostas aparecem ali: confira e toque em <b>Usar esta foto</b> ou <b>Recusar</b>.</li></ol>', ir: '#/formulario' },
    { id: 'emails', quem: 'escola', p: 'Onde vejo o e-mail institucional dos servidores?', lugares: ['emails', 'inicio'], chaves: 'email e-mail institucional professor lista copiar baixar',
      r: '<p>Em <b>E-mails institucionais</b>: dá para copiar ou baixar a lista e repassar a cada servidor. Com o e-mail @professor, o professor entra no próprio perfil.</p>', ir: '#/emails' },
    { id: 'pcarteira', quem: 'professor', p: 'Onde está a minha carteira?', lugares: ['inicio', 'minha-carteira'], chaves: 'carteira cracha qr presenca mostrar',
      r: '<p>Em <b>Minha carteira</b>. Ela aparece depois que a escola emitir. Mostre o QR na hora da presença nas formações.</p>', ir: '#/minha-carteira' },
    { id: 'pcert', quem: 'professor', p: 'Como vejo e baixo os meus certificados?', lugares: ['inicio', 'meus-certificados'], chaves: 'certificado ver baixar abrir',
      r: '<p>Em <b>Meus certificados</b>, toque em <b>Ver</b> ou <b>Baixar</b>. Algum errado ou faltando? Peça para a escola pedir a correção.</p>', ir: '#/meus-certificados' },
    { id: 'pcalc', quem: 'professor', p: 'Quanto eu já tenho de formação no ano?', lugares: ['inicio', 'calculadora', 'historico'], chaves: 'calculadora porcentagem horas ano pontos etapa',
      r: '<p>Em <b>Calculadora da Formação</b>: as horas de cada item e a porcentagem do ano. O histórico de todos os anos fica em <b>Histórico formativo</b>.</p>', ir: '#/calculadora' },
    { id: 'pdados', quem: 'professor', p: 'Como mudo a minha foto ou o meu WhatsApp?', lugares: ['meus-dados', 'inicio'], chaves: 'foto whatsapp telefone email contato aniversario dados mudar',
      r: '<p>Em <b>Meus dados</b>. A foto vai para a escola conferir. Do aniversário, guardamos só o dia e o mês.</p>', ir: '#/meus-dados' },
    { id: 'codigo', quem: 'todos', p: 'O código de entrada não chegou', lugares: ['inicio'], chaves: 'codigo nao chegou email entrar spam',
      r: '<p>Olhe a caixa de <b>spam</b> e espere 1 ou 2 minutos. Depois, toque em <b>Mandar de novo</b>. Se ainda não chegar, fale com o Contato Administrativo do Portal SEMEC.</p>' }
  ];
  let PERGUNTAS = TODAS;
  const deQuem = () => { const m = (AF.modo && AF.modo()) || ''; PERGUNTAS = TODAS.filter((q) => q.quem === 'todos' || q.quem === m || !m); };

  const tirarAcentos = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  function procurar(texto) {
    deQuem();
    const palavras = tirarAcentos(texto).split(/[^a-z0-9]+/).filter((w) => w.length > 2);
    if (!palavras.length) return [];
    return PERGUNTAS.map((q) => {
      const alvo = tirarAcentos(q.p + ' ' + q.chaves);
      return { q, pontos: palavras.reduce((s, w) => s + (alvo.includes(w) ? 1 : 0), 0) };
    }).filter((x) => x.pontos > 0).sort((a, b) => b.pontos - a.pontos).slice(0, 3).map((x) => x.q);
  }

  /* Montagem */
  const botao = document.createElement('button');
  botao.className = 'af-robo'; botao.type = 'button'; botao.setAttribute('aria-expanded', 'false'); botao.setAttribute('aria-controls', 'afAjuda');
  botao.innerHTML = '<img src="' + mascote('ajuda') + '" alt=""><span>Ajuda</span>';
  const janela = document.createElement('section');
  janela.className = 'af-ajuda'; janela.id = 'afAjuda'; janela.hidden = true; janela.setAttribute('role', 'dialog'); janela.setAttribute('aria-label', 'Ajuda do Tangará');
  document.body.append(botao, janela);

  let conversa = []; // [{ quem: 'eu'|'tangara', html }]
  const lugarAtual = () => { const a = document.querySelector('#menu-lateral [aria-current="page"]'); return a ? a.dataset.lugar : 'inicio'; };

  function sugestoes(lista) {
    return '<div class="af-ajuda-sugestoes">' + lista.map((q) => '<button type="button" data-pergunta="' + q.id + '">' + esc(q.p) + '</button>').join('') + '</div>';
  }
  function desenhar() {
    deQuem();
    const daTela = PERGUNTAS.filter((q) => q.lugares.includes(lugarAtual())).slice(0, 4);
    const inicio = '<div class="af-msg tangara"><img src="' + mascote('ajuda') + '" alt=""><div>Oi! Sou o Tangará. Toque numa dúvida ou escreva com as suas palavras.</div></div>' +
      sugestoes(daTela.length ? daTela : PERGUNTAS.slice(0, 4));
    janela.innerHTML =
      '<header><img src="' + mascote('ajuda') + '" alt=""><div><strong>Tangará ajuda</strong><span>Respostas rápidas</span></div>' +
      '<button type="button" class="af-ajuda-fechar" aria-label="Fechar a ajuda">×</button></header>' +
      '<div class="af-ajuda-corpo" id="afAjudaCorpo">' + inicio +
        conversa.map((m) => m.quem === 'eu' ? '<div class="af-msg eu"><div>' + esc(m.html) + '</div></div>'
          : '<div class="af-msg tangara"><img src="' + mascote('ajuda') + '" alt=""><div>' + m.html + '</div></div>').join('') +
      '</div>' +
      '<form class="af-ajuda-form"><label class="sr-only" for="afPergunta">Escreva sua dúvida</label>' +
      '<input id="afPergunta" type="text" autocomplete="off" placeholder="Escreva sua dúvida…"><button type="submit">Enviar</button></form>' +
      '<p class="af-ajuda-todas"><button type="button" data-todas>Ver todas as dúvidas</button> · <a href="' + CONTATO + '">Falar com uma pessoa</a></p>';
    const corpo = document.getElementById('afAjudaCorpo'); corpo.scrollTop = corpo.scrollHeight;
  }
  function responder(q) {
    conversa.push({ quem: 'eu', html: q.p });
    conversa.push({ quem: 'tangara', html: q.r + (q.ir ? '<a class="af-msg-ir" href="' + q.ir + '" data-ir>Me leve lá ›</a>' : '') });
    desenhar();
  }
  function abrir() { janela.hidden = false; botao.setAttribute('aria-expanded', 'true'); botao.hidden = true; desenhar(); document.getElementById('afPergunta').focus(); }
  function fechar() { janela.hidden = true; botao.hidden = false; botao.setAttribute('aria-expanded', 'false'); botao.focus(); }

  botao.addEventListener('click', abrir);
  janela.addEventListener('click', (ev) => {
    if (ev.target.closest('.af-ajuda-fechar')) { fechar(); return; }
    const s = ev.target.closest('[data-pergunta]');
    if (s) { responder(PERGUNTAS.find((q) => q.id === s.dataset.pergunta)); return; }
    if (ev.target.closest('[data-todas]')) { conversa.push({ quem: 'tangara', html: 'Estas são todas as dúvidas que eu sei responder:' + sugestoes(PERGUNTAS) }); desenhar(); return; }
    if (ev.target.closest('[data-ir]')) { if (window.matchMedia('(max-width: 719px)').matches) fechar(); }
  });
  janela.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const campo = document.getElementById('afPergunta'); const t = campo.value.trim(); if (!t) return;
    const achou = procurar(t);
    conversa.push({ quem: 'eu', html: t });
    if (achou.length) {
      const q = achou[0];
      conversa.push({ quem: 'tangara', html: q.r + (q.ir ? '<a class="af-msg-ir" href="' + q.ir + '" data-ir>Me leve lá ›</a>' : '') +
        (achou.length > 1 ? '<p class="af-msg-mais">Era outra coisa?</p>' + sugestoes(achou.slice(1)) : '') });
    } else {
      conversa.push({ quem: 'tangara', html: 'Não entendi bem. Tente com outras palavras, toque em <b>Ver todas as dúvidas</b> ou <a href="' + CONTATO + '">fale com o Contato Administrativo do Portal SEMEC</a>.' });
    }
    desenhar(); document.getElementById('afPergunta').focus();
  });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !janela.hidden) fechar(); });
  window.addEventListener('hashchange', () => { if (!janela.hidden) desenhar(); });
})(window.AF);
