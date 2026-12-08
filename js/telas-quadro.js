/*
  QUADRO DA ESCOLA — o que a equipe gestora faz:
   Início · Quem atua na escola · Pessoa (foto, carteira, não atua mais) · Incluir servidor (pelo CPF)
   · Revisar o quadro (a cada 2 meses) · E-mails institucionais.
  Regras: o CPF nunca aparece na tela (só é digitado para incluir); nada de motivo de saída, licença ou observação;
  quem saiu continua com cadastro, histórico e certificados guardados.
*/
(function (AF) {
  'use strict';
  const { D, esc, iniciais, guia, cartao, painel, linha, lista, pill, botao, link, acoes, campo } = AF;
  const MESES_REVISAO = 2;
  const hojeBR = () => { const d = new Date(); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear(); };
  AF.hojeBR = hojeBR;
  // Listas que podem vir como texto (teste) ou como { id, nome } (Apps Script)
  AF.nomeDe = (lista, id) => { const x = (lista || []).find((c) => (typeof c === 'string' ? c : c && c.id) === id); return x ? (typeof x === 'string' ? x : x.nome) : id; };
  AF.ACOES.imprimirUma = () => AF.aviso('No teste a carteira não é gerada: o PDF de verdade vem do modelo do Drive.');

  // Situação de cada pessoa, para a linha e os números
  const semFoto = (p) => p.foto !== 'ENVIADA';
  const semCarteira = (p) => !p.carteira;
  AF.situacaoPessoa = (p) => [
    p.foto === 'ENVIADA' ? pill('pill-ok', 'Foto ok') : (p.foto === 'RECUSADA' ? pill('pill-danger', 'Foto recusada') : pill('pill-waiting', 'Sem foto')),
    p.carteira ? pill('pill-ok', 'Carteira ' + D.anoCarteira) : pill('pill-muted', 'Sem carteira ' + D.anoCarteira),
    p.email ? '' : pill('pill-waiting', 'Sem e-mail institucional')
  ].join(' ');
  function revisao() {
    if (!D.revisao.ultima) return { ultima: 'ainda não feita', proxima: 'agora', atrasada: true, por: '—' };
    const ult = new Date(D.revisao.ultima + 'T12:00:00'); const prox = new Date(ult); prox.setMonth(prox.getMonth() + MESES_REVISAO);
    const iso = prox.toISOString().slice(0, 10);
    return { ultima: AF.dataBR(D.revisao.ultima), proxima: AF.dataBR(iso), atrasada: iso <= AF.hoje(), por: D.revisao.por };
  }
  AF.revisaoQuadro = revisao;
  const fotoPessoa = (p, cls) => p.fotoUrl ? '<img class="' + cls + '" src="' + p.fotoUrl + '" alt="">' : '<span class="' + cls + ' qs-sem-foto" aria-hidden="true">' + esc(iniciais(p.nome)) + '</span>';
  AF.fotoPessoa = fotoPessoa;

  /* ===== INÍCIO ===== */
  AF.TELAS.inicio = () => {
    const P = D.pessoas; const R = revisao(); const novas = D.respostas.filter((r) => r.situacao === 'NOVA').length;
    const prontas = P.filter((p) => p.foto === 'ENVIADA' && !p.carteira).length;
    const hora = new Date().getHours(); const saud = hora < 12 ? 'Bom dia' : (hora < 18 ? 'Boa tarde' : 'Boa noite');
    const fazer = [];
    if (R.atrasada) fazer.push(linha('#/revisar', '', 'Revisar o quadro', 'A última revisão foi em ' + R.ultima + '. A revisão é a cada 2 meses.', pill('pill-waiting', 'Está na hora')));
    if (novas) fazer.push(linha('#/formulario', '', 'Conferir respostas do formulário da carteira', novas + (novas > 1 ? ' respostas novas' : ' resposta nova') + ' com foto para conferir.'));
    if (prontas) fazer.push(linha('#/carteiras', '', 'Emitir carteiras', prontas + (prontas > 1 ? ' pessoas já têm foto' : ' pessoa já tem foto') + ' e estão sem a carteira de ' + D.anoCarteira + '.'));
    const recusadas = P.filter((p) => p.foto === 'RECUSADA');
    if (recusadas.length) fazer.push(linha('#/pessoa/' + recusadas[0].id, '', 'Foto recusada: ' + recusadas[0].nome, 'Peça outra foto da pessoa.'));
    return {
      titulo: 'Quadro de servidores', lugar: 'inicio', caminho: [],
      html: guia(hora < 12 ? 'bom-dia' : (hora < 18 ? 'boa-tarde' : 'boa-noite'), '<b>' + saud + ', ' + esc(AF.usuario.nome.split(' ')[0]) + '!</b> Aqui você cuida do quadro da <b>' + esc(D.escola) + '</b>: quem atua na escola, as fotos e as carteiras.') +
        '<div class="af-numeros">' +
          '<a href="#/quadro"><b>' + P.length + '</b><span>atuando</span></a>' +
          '<a href="#/carteiras"><b>' + P.filter(semFoto).length + '</b><span>sem foto</span></a>' +
          '<a href="#/carteiras"><b>' + P.filter(semCarteira).length + '</b><span>sem carteira ' + D.anoCarteira + '</span></a>' +
          '<a href="#/emails"><b>' + P.filter((p) => !p.email).length + '</b><span>sem e-mail institucional</span></a>' +
        '</div>' +
        (fazer.length ? painel('Para resolver', 'Precisa de você', lista(fazer), String(fazer.length)) : '') +
        '<p class="af-titulo-secao">Quadro</p><div class="tool-grid">' +
          cartao('#/quadro', 'quadro-servidores-01', 'Quem atua na escola', 'A lista do quadro. Toque numa pessoa para ver foto e carteira.', true) +
          cartao('#/incluir', 'quadro-servidores-02', 'Incluir servidor', 'Quem chegou na escola. Começa pelo CPF.') +
          cartao('#/revisar', 'quadro-servidores-04', 'Revisar o quadro', 'A cada 2 meses: confira se todos ainda estão aqui.') +
        '</div>' +
        '<p class="af-titulo-secao">Carteira funcional</p><div class="tool-grid">' +
          cartao('#/carteiras', 'quadro-servidores-03', 'Fotos e carteiras', 'Emitir e imprimir as carteiras de ' + D.anoCarteira + '.') +
          cartao('#/formulario', 'quadro-servidores-06', 'Formulário da carteira', 'O link para o servidor mandar a foto pelo celular.') +
          cartao('#/emails', 'comunicado', 'E-mails institucionais', 'A lista para repassar a cada servidor.') +
        '</div>'
    };
  };

  /* ===== QUEM ATUA NA ESCOLA ===== */
  AF.TELAS.quadro = () => ({
    titulo: 'Quem atua na escola', lugar: 'quadro', caminho: [['Quem atua na escola']],
    html: guia('quadro-servidores-05', 'Esta é a lista de quem atua na <b>' + esc(D.escola) + '</b>. Toque numa pessoa para ver a foto e a carteira, ou para marcar que ela <b>não atua mais</b> aqui.') +
      '<section class="panel"><div class="qs-barra"><label class="af-busca"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/></svg><span class="sr-only">Procurar pelo nome</span>' +
        '<input type="search" data-filtra="listaQuadro" placeholder="Procurar pelo nome" autocomplete="off"></label>' + link('#/incluir', '+ Incluir servidor') + '</div>' +
        '<div class="af-lista" id="listaQuadro">' + D.pessoas.slice().sort((a, b) => a.nome.localeCompare(b.nome)).map((p) =>
          '<a class="af-linha qs-linha" href="#/pessoa/' + p.id + '" data-busca="' + esc(p.nome.toLowerCase()) + '">' + fotoPessoa(p, 'qs-mini') +
          '<span><span class="af-nome">' + esc(p.nome) + '</span><span class="af-sub">' + esc(p.cargo) + ' · ' + esc(p.vinculo) + '</span><span class="qs-pills">' + AF.situacaoPessoa(p) + '</span></span>' +
          '<span class="af-seta" aria-hidden="true">›</span></a>').join('') + '</div>' +
        '<details class="af-filtros qs-saiu"><summary>Quem saiu da escola (' + D.saiu.length + ')</summary>' +
          '<p class="af-quando">O cadastro, o histórico e os certificados continuam guardados. Se a pessoa voltar, use <a href="#/incluir">Incluir servidor</a> com o CPF dela.</p>' +
          lista(D.saiu.map((p) => linha('', iniciais(p.nome), p.nome, esc(p.cargo) + ' · saiu em ' + esc(p.ate))), '<p class="af-quando">Ninguém.</p>') + '</details></section>'
  });

  /* ===== UMA PESSOA ===== */
  AF.estado.fotoNova = null;
  AF.TELAS.pessoa = (partes) => {
    const p = AF.pessoa(partes[1]);
    const caminho = [['Quem atua na escola', '#/quadro'], [p ? p.nome : 'Servidor']];
    if (!p) return { titulo: 'Servidor', lugar: 'quadro', caminho, html: guia('404', 'Não achei essa pessoa no quadro. <a href="#/quadro">Voltar à lista</a>.') };
    if (partes[2] === 'saiu') {
      return { titulo: 'Não atua mais', lugar: 'quadro', caminho: caminho.slice(0, 1).concat([[p.nome, '#/pessoa/' + p.id], ['Não atua mais']]),
        html: guia('atencao', '<b>' + esc(p.nome) + '</b> sai do quadro da ' + esc(D.escola) + '. Nenhum motivo é pedido. O cadastro, o histórico e os certificados da pessoa continuam guardados.') +
          '<section class="panel"><p>Quem está fazendo: <b>' + esc(AF.usuario.nome) + '</b>.</p>' +
          acoes(botao('marcarSaida', 'Confirmar: não atua mais aqui', 'button-primary', ' data-id="' + p.id + '" data-volta="' + (partes[3] === 'revisar' ? '#/revisar' : '#/quadro') + '"'), link(partes[3] === 'revisar' ? '#/revisar' : '#/pessoa/' + p.id, 'Cancelar', 'button-ghost')) + '</section>' };
    }
    const travada = !!p.carteira; const nova = AF.estado.fotoNova && AF.estado.fotoNova.p === p.id ? AF.estado.fotoNova.url : '';
    return {
      titulo: p.nome, lugar: 'quadro', caminho,
      html: '<section class="panel qs-pessoa">' + (nova ? '<img class="qs-foto" src="' + nova + '" alt="Foto nova">' : fotoPessoa(p, 'qs-foto')) +
          '<div><p class="kicker">' + esc(p.vinculo) + '</p><h2 class="af-h2">' + esc(p.nome) + '</h2><p>' + esc(p.cargo) + ' · ' + esc(D.escola) + '</p>' +
          '<p class="qs-pills">' + AF.situacaoPessoa(p) + '</p>' +
          '<p class="af-quando">' + (p.email ? 'E-mail institucional: <b>' + esc(p.email) + '</b>' : 'Sem e-mail institucional. A pessoa deve procurar a SEMEC.') + '</p></div></section>' +
        painel('Foto', 'Foto da carteira',
          (travada ? '<p>A carteira de ' + D.anoCarteira + ' já foi emitida: a foto só muda no próximo ano.</p>'
            : (nova ? guia('camera', 'Ficou boa? Confira: <b>rosto de frente, fundo claro</b>, sem óculos escuros ou boné.') + acoes(botao('salvarFoto', 'Salvar esta foto', 'button-primary', ' data-id="' + p.id + '"'), botao('descartarFoto', 'Escolher outra', 'button-ghost'))
              : '<p>' + (p.foto === 'ENVIADA' ? 'Foto enviada em ' + esc(p.fotoData || '') + '. Confira se é a pessoa e se segue as orientações.' : p.foto === 'RECUSADA' ? 'A foto foi recusada. Escolha outra foto da pessoa.' : 'Ainda sem foto. Tire ou escolha a foto da pessoa.') + '</p>' +
                '<p class="af-quando">Rosto de frente, fundo claro, sem óculos escuros ou boné. A foto é cortada no formato da carteira (3 × 4).</p>' +
                acoes('<label class="button button-ghost qs-arquivo">' + (p.foto === 'ENVIADA' ? 'Trocar a foto' : 'Tirar ou escolher a foto') + '<input type="file" accept="image/jpeg,image/png" capture="user" data-muda="fotoEscolhida" data-id="' + p.id + '"></label>',
                  p.foto === 'ENVIADA' ? botao('recusarFoto', 'Recusar a foto', 'button-ghost', ' data-id="' + p.id + '"') : '') +
                '<p class="af-quando">A pessoa também pode mandar a foto pelo <a href="#/formulario">formulário da carteira</a>.</p>'))) +
        painel('Carteira funcional e de benefícios', 'Carteira ' + D.anoCarteira,
          (p.carteira ? '<p>' + pill('pill-ok', 'Emitida em ' + p.carteira) + '</p>' + acoes(botao('imprimirUma', 'Imprimir de novo', 'button-ghost', ' data-id="' + p.id + '"'), botao('reemitir', 'Reemitir (perdeu ou mudou dado)', 'button-ghost', ' data-id="' + p.id + '"'))
            : (p.foto === 'ENVIADA' ? '<p>Já tem foto: pode emitir a carteira.</p>' + acoes(botao('emitirUma', 'Emitir a carteira', 'button-primary', ' data-id="' + p.id + '"'))
              : '<p>Sem foto, não há carteira. Primeiro a foto.</p>'))) +
        painel('Quadro', 'Não atua mais aqui?', '<p>Se a pessoa saiu da escola, marque aqui. Nenhum motivo é pedido.</p>' + acoes(link('#/pessoa/' + p.id + '/saiu', 'Marcar que não atua mais', 'button-ghost')))
    };
  };

  // Foto: corta em 3 × 4 e reduz, para caber no aparelho
  function prepararFoto(arquivo) {
    return new Promise((ok, falha) => {
      if (!/^image\/(jpeg|png)$/.test(arquivo.type)) { falha(new Error('Escolha uma foto em JPG ou PNG.')); return; }
      const url = URL.createObjectURL(arquivo); const img = new Image();
      img.onload = () => {
        const alvo = 3 / 4, w = img.naturalWidth, h = img.naturalHeight;
        const cw = w / h > alvo ? h * alvo : w, ch = w / h > alvo ? h : w / alvo;
        const c = document.createElement('canvas'); c.width = 300; c.height = 400;
        c.getContext('2d').drawImage(img, (w - cw) / 2, (h - ch) / 2, cw, ch, 0, 0, 300, 400);
        URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', 0.86));
      };
      img.onerror = () => { URL.revokeObjectURL(url); falha(new Error('Não consegui abrir esta foto. Tente outra.')); };
      img.src = url;
    });
  }
  AF.prepararFoto = prepararFoto;
  AF.MUDANCAS.fotoEscolhida = (el) => {
    const a = el.files && el.files[0]; if (!a) return;
    prepararFoto(a).then((url) => { AF.estado.fotoNova = { p: el.dataset.id, url }; AF.desenhar(true); }).catch((e) => AF.aviso(e.message));
  };
  AF.ACOES.descartarFoto = () => { AF.estado.fotoNova = null; AF.desenhar(true); };
  AF.ACOES.salvarFoto = (el) => {
    const p = AF.pessoa(el.dataset.id); p.foto = 'ENVIADA'; p.fotoData = hojeBR(); p.fotoUrl = AF.estado.fotoNova.url; AF.estado.fotoNova = null;
    AF.registrar('salvou a foto de ' + p.nome); AF.aviso('Foto salva. Agora já dá para emitir a carteira.'); AF.desenhar(true);
  };
  AF.ACOES.recusarFoto = (el) => {
    const p = AF.pessoa(el.dataset.id); p.foto = 'RECUSADA'; p.fotoUrl = '';
    AF.registrar('recusou a foto de ' + p.nome); AF.aviso('Foto recusada. Escolha outra ou peça para a pessoa mandar pelo formulário.'); AF.desenhar(true);
  };
  AF.ACOES.emitirUma = (el) => {
    const p = AF.pessoa(el.dataset.id); p.carteira = hojeBR();
    AF.registrar('emitiu a carteira de ' + p.nome); AF.aviso('Carteira emitida. No teste o PDF não é gerado.'); AF.desenhar(true);
  };
  AF.ACOES.reemitir = (el) => {
    const p = AF.pessoa(el.dataset.id); p.carteira = hojeBR();
    AF.registrar('reemitiu a carteira de ' + p.nome); AF.aviso('Carteira reemitida. A anterior deixa de valer.'); AF.desenhar(true);
  };
  AF.ACOES.marcarSaida = (el) => {
    const i = D.pessoas.findIndex((x) => x.id === el.dataset.id); const p = D.pessoas[i];
    D.pessoas.splice(i, 1); D.saiu.unshift({ id: p.id, nome: p.nome, cargo: p.cargo, vinculo: p.vinculo, ate: hojeBR() });
    AF.registrar(p.nome + ' não atua mais na escola'); AF.aviso(p.nome + ' saiu do quadro. O cadastro e os certificados continuam guardados.');
    location.hash = el.dataset.volta || '#/quadro';
  };

  /* ===== INCLUIR SERVIDOR (assistente) ===== */
  const opcoesCadastro = (lista, selecionado) => (Array.isArray(lista) ? lista : [])
    .map(item => typeof item === 'string' ? { id: item, nome: item } : item)
    .filter(item => item && typeof item.id === 'string' && typeof item.nome === 'string' && item.id.trim() && item.nome.trim())
    .map(({ id, nome }) => '<option value="' + esc(id) + '"' + (id === selecionado ? ' selected' : '') + '>' + esc(nome) + '</option>')
    .join('');
  AF.estado.incluir = { passo: 0 };
  AF.TELAS.incluir = () => {
    const I = AF.estado.incluir; const caminho = [['Incluir servidor']];
    const passos = ['CPF', 'Quem é', 'Cargo e vínculo', 'Conferir'];
    const barra = '<p class="af-passos">Passo ' + (I.passo + 1) + ' de ' + passos.length + ': ' + passos[I.passo] + ' ' + AF.barra(I.passo + 1, passos.length) + '</p>';
    let corpo;
    if (I.passo === 0) {
      corpo = guia('quadro-servidores-02', 'Vamos incluir quem chegou na escola. Comece pelo <b>CPF</b>: se a pessoa já tem cadastro na Rede, eu mostro o nome para você conferir. O CPF não aparece em lugar nenhum depois.') +
        '<section class="panel af-form">' + campo('CPF da pessoa', '<input type="text" id="iCpf" inputmode="numeric" autocomplete="off" maxlength="14" placeholder="000.000.000-00" data-mascara="cpf">') +
        acoes(botao('incluirCpf', 'Continuar')) + '<p class="af-teste">No teste: um CPF que termina em <b>00</b> já tem cadastro; os outros não.</p></section>';
    } else if (I.passo === 1) {
      corpo = I.existe
        ? guia('quadro-servidores-05', 'Achei o cadastro: <b>' + esc(I.nome) + '</b>. É esta pessoa?') + '<section class="panel">' + acoes(botao('incluirIr', 'Sim, é ela', 'button-primary', ' data-ir="2"'), botao('incluirRecomecar', 'Não, digitar o CPF de novo', 'button-ghost')) + '</section>'
        : guia('pensando', 'Este CPF ainda não tem cadastro na Rede. Escreva o <b>nome completo</b>, com acentos, do jeito que está no documento.') +
          '<section class="panel af-form">' + campo('Nome completo', '<input type="text" id="iNome" maxlength="120" autocomplete="off" value="' + esc(I.nome || '') + '">') +
          acoes(botao('incluirNome', 'Continuar'), botao('incluirRecomecar', 'Voltar', 'button-ghost')) + '</section>';
    } else if (I.passo === 2) {
      corpo = guia('quadro-servidores-04', 'Agora o <b>cargo ou função</b> e o <b>tipo de vínculo</b> de ' + esc(I.nome.split(' ')[0]) + '. Estagiários e terceirizados também entram no quadro.') +
        '<section class="panel af-form"><div class="af-dois">' +
          campo('Cargo ou função', '<select id="iCargo"><option value="">Escolha…</option>' + opcoesCadastro(D.cargos, I.cargo) + '</select>') +
          campo('Tipo de vínculo', '<select id="iVinculo"><option value="">Escolha…</option>' + opcoesCadastro(D.vinculos, I.vinculo) + '</select>') + '</div>' +
          '<p class="af-quando">Escola de atuação: <b>' + esc(D.escola) + '</b>. Esta inclusão não altera a lotação do RH.</p>' +
          acoes(botao('incluirCargo', 'Continuar'), botao('incluirIr', 'Voltar', 'button-ghost', ' data-ir="1"')) + '</section>';
    } else {
      corpo = guia('quadro-servidores-01', 'Confira e toque em <b>Incluir no quadro</b>.') +
        '<section class="panel"><dl class="data-list">' + [['Nome', I.nome], ['Cargo ou função', AF.nomeDe(D.cargos, I.cargo)], ['Vínculo', AF.nomeDe(D.vinculos, I.vinculo)], ['Escola de atuação', D.escola], ['Quem está incluindo', AF.usuario.nome]]
          .map((r) => '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>').join('') + '</dl>' +
        acoes(botao('incluirSalvar', 'Incluir no quadro'), botao('incluirIr', 'Voltar', 'button-ghost', ' data-ir="2"')) + '</section>';
    }
    return { titulo: 'Incluir servidor', lugar: 'incluir', caminho, html: barra + corpo };
  };
  AF.ACOES.incluirCpf = () => {
    const el = document.getElementById('iCpf'); const n = el.value.replace(/\D/g, '');
    if (n.length !== 11) { AF.aviso('Digite os 11 números do CPF.'); return; }
    el.value = ''; // o CPF não fica na tela nem no aparelho: vai direto para o Apps Script
    const achou = D.rede.find((r) => n.endsWith(r.final));
    AF.estado.incluir = { passo: 1, existe: !!achou, nome: achou ? achou.nome : '' };
    AF.desenhar();
  };
  AF.ACOES.incluirRecomecar = () => { AF.estado.incluir = { passo: 0 }; AF.desenhar(); };
  AF.ACOES.incluirIr = (el) => { AF.estado.incluir.passo = Number(el.dataset.ir); AF.desenhar(); };
  AF.ACOES.incluirNome = () => {
    const v = document.getElementById('iNome').value.trim().replace(/\s+/g, ' ');
    if (v.split(' ').length < 2) { AF.aviso('Escreva o nome completo da pessoa.'); return; }
    Object.assign(AF.estado.incluir, { nome: v, passo: 2 }); AF.desenhar();
  };
  AF.ACOES.incluirCargo = () => {
    const c = document.getElementById('iCargo').value; const v = document.getElementById('iVinculo').value;
    if (!c) { AF.aviso('Escolha o cargo ou função.'); return; }
    if (!v) { AF.aviso('Escolha o tipo de vínculo.'); return; }
    Object.assign(AF.estado.incluir, { cargo: c, vinculo: v, passo: 3 }); AF.desenhar();
  };
  AF.ACOES.incluirSalvar = () => {
    const I = AF.estado.incluir;
    const p = { id: AF.novoId('p'), nome: I.nome, cargo: AF.nomeDe(D.cargos, I.cargo), vinculo: AF.nomeDe(D.vinculos, I.vinculo), email: '', foto: 'SEM', carteira: '' };
    D.pessoas.push(p); AF.registrar('incluiu ' + p.nome + ' no quadro'); AF.estado.incluir = { passo: 0 };
    AF.aviso(p.nome + ' entrou no quadro. Agora falta a foto.'); location.hash = '#/pessoa/' + p.id;
  };

  /* ===== REVISAR O QUADRO (a cada 2 meses) ===== */
  AF.estado.revisando = {};
  AF.TELAS.revisar = () => {
    const R = revisao(); const S = AF.estado.revisando; const feitos = D.pessoas.filter((p) => S[p.id]).length;
    return {
      titulo: 'Revisar o quadro', lugar: 'revisar', caminho: [['Revisar o quadro']],
      html: guia('quadro-servidores-04', 'A cada <b>2 meses</b> a escola confere o quadro. Para cada pessoa, toque em <b>Está aqui</b> ou <b>Saiu</b>. Nenhum motivo é pedido.') +
        '<section class="panel"><p>Última revisão: <b>' + esc(R.ultima) + '</b> (' + esc(R.por) + ') · Próxima: <b>' + esc(R.proxima) + '</b> ' + (R.atrasada ? pill('pill-waiting', 'Está na hora') : pill('pill-ok', 'Em dia')) + '</p>' +
          '<p class="af-passos">Conferidos: ' + feitos + ' de ' + D.pessoas.length + ' ' + AF.barra(feitos, D.pessoas.length) + '</p></section>' +
        '<section class="panel"><div class="af-lista">' + D.pessoas.slice().sort((a, b) => a.nome.localeCompare(b.nome)).map((p) =>
          '<div class="af-linha qs-revisa' + (S[p.id] ? ' ok' : '') + '">' + fotoPessoa(p, 'qs-mini') + '<span><span class="af-nome">' + esc(p.nome) + '</span><span class="af-sub">' + esc(p.cargo) + '</span></span>' +
          '<span class="qs-revisa-acoes">' + (S[p.id] ? pill('pill-ok', 'Está aqui') + ' <button class="af-link" type="button" data-acao="revisaDesfaz" data-id="' + p.id + '">desfazer</button>'
            : botao('revisaOk', 'Está aqui', 'button-ghost', ' data-id="' + p.id + '"') + link('#/pessoa/' + p.id + '/saiu/revisar', 'Saiu', 'button-ghost')) + '</span></div>').join('') + '</div>' +
          '<p class="af-quando">Falta alguém? Use <a href="#/incluir">Incluir servidor</a>.</p>' +
          acoes(botao('revisaConcluir', 'Revisão concluída', 'button-primary', feitos < D.pessoas.length ? ' disabled' : '')) +
          (feitos < D.pessoas.length ? '<p class="af-quando">O botão libera quando todas as pessoas estiverem conferidas.</p>' : '') + '</section>'
    };
  };
  AF.ACOES.revisaOk = (el) => { AF.estado.revisando[el.dataset.id] = true; AF.desenhar(true); };
  AF.ACOES.revisaDesfaz = (el) => { delete AF.estado.revisando[el.dataset.id]; AF.desenhar(true); };
  AF.ACOES.revisaConcluir = () => {
    D.revisao = { ultima: AF.hoje(), por: AF.usuario.nome }; AF.estado.revisando = {};
    AF.registrar('concluiu a revisão do quadro'); AF.aviso('Revisão concluída. A próxima é daqui a 2 meses.'); AF.desenhar();
  };

  /* ===== E-MAILS INSTITUCIONAIS ===== */
  const listaEmails = () => D.pessoas.slice().sort((a, b) => a.nome.localeCompare(b.nome)).map((p) => [p.nome, p.email || 'sem e-mail institucional (procurar a SEMEC)']);
  AF.TELAS.emails = () => ({
    titulo: 'E-mails institucionais', lugar: 'emails', caminho: [['E-mails institucionais']],
    html: guia('comunicado', 'Repasse a cada servidor o seu <b>e-mail institucional</b>. Com ele, o professor entra no próprio perfil e vê a carteira, os certificados e a formação. Quem está sem e-mail deve procurar a SEMEC.') +
      '<section class="panel">' + acoes(botao('copiarEmails', 'Copiar a lista (nome e e-mail)'), botao('baixarEmails', 'Baixar a lista (planilha)', 'button-ghost')) +
        '<div class="af-lista">' + listaEmails().map((x) => '<div class="af-linha"><span><span class="af-nome">' + esc(x[0]) + '</span><span class="af-sub' + (x[1].startsWith('sem') ? ' qs-falta' : '') + '">' + esc(x[1]) + '</span></span></div>').join('') + '</div></section>'
  });
  AF.ACOES.copiarEmails = () => AF.copiar(listaEmails().map((x) => x[0] + ': ' + x[1]).join('\n'), 'Lista copiada (' + D.pessoas.length + ' pessoas).');
  AF.ACOES.baixarEmails = () => {
    const c = (v) => '"' + String(v).replace(/"/g, '""') + '"';
    const csv = '﻿' + [['Nome', 'E-mail institucional']].concat(listaEmails()).map((x) => x.map(c).join(';')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'E-mails institucionais - ' + D.escola.replace(/[\\/:*?"<>|]/g, '') + '.csv'; document.body.appendChild(a); a.click(); a.remove();
  };
})(window.AF);
