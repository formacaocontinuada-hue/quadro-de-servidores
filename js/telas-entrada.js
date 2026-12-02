/*
  ENTRADA — duas portas, sem depender do login do Chrome:
   1. Equipe gestora da escola: escolhe a escola → código no e-mail da escola → quem está usando
      (é a mesma entrada da Área da Escola: quem já entrou lá, entra direto aqui).
   2. Professor: digita o e-mail @professor → recebe um código → entra no próprio perfil.
*/
(function (AF) {
  'use strict';
  const { D, esc, iniciais, mascote, PORTAL } = AF;
  const CONTATO = 'https://formacaocontinuada-hue.github.io/central-certificados-semec/entrar-em-contato.html?de=quadro';
  const DIAS_LEMBRAR = 30;
  const DOMINIO_PROF = '@professor.tangaradaserra.mt.gov.br';
  AF.estado.entrada = { passo: 'quem' };

  function casca(fig, kicker, titulo, corpo) {
    return '<div class="auth-shell"><section class="auth-intro"><span class="auth-brand"><img src="' + PORTAL + 'assets/marca/brasao-tangara.webp" alt="Brasão de Tangará da Serra">' +
      '<span><strong>Prefeitura Municipal de Tangará da Serra</strong><small>SEMEC — Secretaria Municipal de Educação</small></span></span>' +
      '<p class="auth-kicker">Portal SEMEC</p><h2>Quadro de servidores</h2><p class="qs-intro">Para a escola cuidar do quadro e das carteiras, e para o professor acompanhar a própria formação.</p></section>' +
      '<section class="auth-card" aria-labelledby="entrada-titulo"><img class="auth-mascot" src="' + mascote(fig) + '" alt="">' +
      '<p class="auth-kicker">' + esc(kicker) + '</p><h1 id="entrada-titulo">' + titulo + '</h1>' + corpo + '</section></div>';
  }
  const voltarInicio = '<p class="af-entrada-rodape"><button class="af-link" type="button" data-acao="entradaPasso" data-p="quem">‹ Voltar</button></p>';

  AF.TELAS.entrada = () => {
    const E = AF.estado.entrada;
    // Escola já entrou neste aparelho (pela Área da Escola ou por aqui): só falta dizer quem está usando
    if (AF.acesso && !AF.usuario && E.passo !== 'professor' && E.passo !== 'codigoProf') {
      return { entrada: true, titulo: 'Quem está usando?', html: casca('boas-vindas', AF.acesso.nome, 'Quem está usando?',
        '<p>Toque no seu nome. Este aparelho vai lembrar de você.</p>' +
        '<div class="af-nomes">' + D.equipe.map((g) => '<button type="button" data-acao="entrar" data-id="' + g.id + '"><span class="af-ini">' + esc(iniciais(g.nome)) + '</span><span><b>' + esc(g.nome) + '</b><small>' + esc(g.funcao) + '</small></span></button>').join('') + '</div>' +
        '<p class="af-quando">Seu nome não está aqui? Fale com o <a href="' + CONTATO + '">Contato Administrativo do Portal SEMEC</a>.</p>' +
        '<p class="af-entrada-rodape"><button class="af-link" type="button" data-acao="sairAparelho">Não é esta escola? Entrar com outra</button> · <button class="af-link" type="button" data-acao="entradaPasso" data-p="professor">Sou professor(a)</button></p>') };
    }
    if (E.passo === 'escola') {
      return { entrada: true, titulo: 'Qual é a sua escola?', html: casca('quadro-servidores-01', 'Equipe gestora', 'Qual é a sua escola?',
        '<p>Escolha a escola. Vamos mandar um código para o e-mail institucional dela.</p>' +
        '<label class="af-busca"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/></svg><span class="sr-only">Procurar a escola</span>' +
        '<input type="search" data-filtra="listaEscolas" placeholder="Procurar pelo nome" autocomplete="off"></label>' +
        '<div class="af-nomes" id="listaEscolas">' + D.escolas.map((u) => '<button type="button" data-acao="escolherEscola" data-id="' + u.id + '" data-busca="' + esc(u.nome.toLowerCase()) + '"><span><b>' + esc(u.nome) + '</b><small>' + esc(u.detalhe) + '</small></span></button>').join('') + '</div>' +
        voltarInicio) };
    }
    if (E.passo === 'codigoEscola') {
      const u = D.escolas.find((x) => x.id === E.escola);
      return { entrada: true, titulo: 'Código de acesso', html: casca('comunicado', u.nome, 'Digite o código',
        '<p>Mandei um <b>código de 6 números</b> para o e-mail da escola:<br><b>' + esc(u.email) + '</b></p>' +
        '<label class="field af-codigo-campo"><span>Código</span><input id="eCodigo" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000"></label>' +
        '<button class="auth-submit" type="button" data-acao="conferirCodigo" data-de="escola">Entrar</button>' +
        '<p class="af-quando">Não chegou? Olhe também a caixa de spam. <button class="af-link" type="button" data-acao="reenviarCodigo">Mandar de novo</button></p>' +
        '<p class="af-teste">No teste, o código é <b>123456</b>.</p>' +
        '<p class="af-entrada-rodape"><button class="af-link" type="button" data-acao="entradaPasso" data-p="escola">‹ Escolher outra escola</button></p>') };
    }
    if (E.passo === 'professor') {
      return { entrada: true, titulo: 'Entrada do professor', html: casca('perfil', 'Professor(a)', 'Qual é o seu e-mail @professor?',
        '<p>Digite o seu <b>e-mail institucional</b>. Vamos mandar um código para ele.</p>' +
        '<label class="field"><span>E-mail institucional</span><span class="qs-email"><input id="pEmail" type="text" inputmode="email" autocomplete="username" placeholder="nome.sobrenome" value="' + esc(E.usuarioEmail || '') + '"><b>' + DOMINIO_PROF + '</b></span></label>' +
        '<button class="auth-submit" type="button" data-acao="pedirCodigoProf">Mandar o código</button>' +
        '<p class="af-quando">Não sabe o seu e-mail @professor ou não consegue entrar nele? A escola tem a lista. Se precisar, fale com o <a href="' + CONTATO + '">Contato Administrativo do Portal SEMEC</a>.</p>' +
        '<p class="af-teste">No teste, use <b>maria.souza</b>.</p>' + voltarInicio) };
    }
    if (E.passo === 'codigoProf') {
      return { entrada: true, titulo: 'Código de acesso', html: casca('comunicado', 'Professor(a)', 'Digite o código',
        '<p>Mandei um <b>código de 6 números</b> para:<br><b>' + esc(E.emailMostrar) + '</b></p>' +
        '<label class="field af-codigo-campo"><span>Código</span><input id="eCodigo" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000"></label>' +
        '<button class="auth-submit" type="button" data-acao="conferirCodigo" data-de="professor">Entrar</button>' +
        '<p class="af-quando">Não chegou? Olhe também a caixa de spam. <button class="af-link" type="button" data-acao="reenviarCodigo">Mandar de novo</button></p>' +
        '<p class="af-teste">No teste, o código é <b>123456</b>.</p>' +
        '<p class="af-entrada-rodape"><button class="af-link" type="button" data-acao="entradaPasso" data-p="professor">‹ Usar outro e-mail</button></p>') };
    }
    // Primeira tela: quem é você?
    return { entrada: true, titulo: 'Entrada', html: casca('quadro-servidores-02', 'Bem-vindos!', 'Quem é você?',
      '<p>Toque na opção que combina com você.</p>' +
      '<div class="af-nomes qs-portas">' +
        '<button type="button" data-acao="entradaPasso" data-p="escola"><img src="' + mascote('quadro-servidores-01') + '" alt=""><span><b>Sou da equipe gestora da escola</b><small>Diretor, coordenador ou secretário escolar: cuidar do quadro e das carteiras.</small></span></button>' +
        '<button type="button" data-acao="entradaPasso" data-p="professor"><img src="' + mascote('central-certificados-02') + '" alt=""><span><b>Sou professor(a)</b><small>Ver minha carteira, meus certificados e minha formação.</small></span></button>' +
      '</div>') };
  };

  AF.ACOES.entradaPasso = (el) => { AF.estado.entrada = { passo: el.dataset.p }; AF.desenhar(); };
  AF.ACOES.escolherEscola = (el) => { AF.estado.entrada = { passo: 'codigoEscola', escola: el.dataset.id }; AF.desenhar(); setTimeout(() => { const c = document.getElementById('eCodigo'); if (c) c.focus(); }, 50); };
  AF.ACOES.reenviarCodigo = () => AF.aviso('Mandei um código novo. No teste, continua 123456.');
  AF.ACOES.pedirCodigoProf = () => {
    let v = document.getElementById('pEmail').value.trim().toLowerCase();
    v = v.replace(/@.*$/, '');
    if (!/^[a-z0-9._-]{3,}$/.test(v)) { AF.aviso('Digite a parte do e-mail antes do @, por exemplo: nome.sobrenome'); return; }
    const email = v + DOMINIO_PROF;
    const achou = D.professores.find((x) => x.emailInteiro === email);
    // Por segurança, a resposta é sempre a mesma: não conta se o e-mail existe ou não
    AF.estado.entrada = { passo: 'codigoProf', usuarioEmail: v, emailMostrar: v.slice(0, 2) + '•••••' + DOMINIO_PROF, prof: achou ? achou.p : '' };
    AF.desenhar(); setTimeout(() => { const c = document.getElementById('eCodigo'); if (c) c.focus(); }, 50);
  };
  AF.ACOES.conferirCodigo = (el) => {
    const v = document.getElementById('eCodigo').value.replace(/\D/g, '');
    if (v.length !== 6) { AF.aviso('O código tem 6 números.'); return; }
    const E = AF.estado.entrada;
    if (v !== '123456' || (el.dataset.de === 'professor' && !E.prof)) { AF.aviso('Código errado. Confira no e-mail e tente de novo.'); return; }
    if (el.dataset.de === 'professor') {
      AF.prof = { p: E.prof, ate: Date.now() + DIAS_LEMBRAR * 864e5 }; AF.gravar('qs-professor', AF.prof);
    } else {
      const u = D.escolas.find((x) => x.id === E.escola);
      AF.acesso = { escola: u.id, nome: u.nome, ate: Date.now() + DIAS_LEMBRAR * 864e5 };
      AF.gravar('ae-acesso', AF.acesso); D.escola = u.nome;
    }
    AF.estado.entrada = { passo: 'quem' }; location.hash = '#/inicio'; AF.desenhar();
  };
  AF.ACOES.entrar = (el) => { AF.usuario = D.equipe.find((g) => g.id === el.dataset.id); AF.gravar('ae-usuario', AF.usuario); location.hash = '#/inicio'; AF.desenhar(); };
  AF.ACOES.teste = (el) => AF.aviso({ abrir: 'No teste o certificado não abre: os dados são de exemplo.', baixar: 'No teste o certificado não baixa: os dados são de exemplo.',
    pdf: 'No teste o PDF não é gerado.', imprimir: 'No teste a carteira não é gerada: o PDF de verdade vem do modelo do Drive.' }[el.dataset.t] || 'Chega quando ligarmos o Apps Script.');
  AF.MASCARAS = { cpf: (v) => v.replace(/\D/g, '').slice(0, 11).replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2') };
})(window.AF);
