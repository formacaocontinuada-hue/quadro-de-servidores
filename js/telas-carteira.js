/*
  CARTEIRA FUNCIONAL E DE BENEFÍCIOS — parte da escola:
   Fotos e carteiras (emitir em lote, 4 por folha A4, página de teste, como imprimir)
   · Formulário da carteira (link e mensagem para o servidor; conferir as respostas com foto).
  Sem foto, não há carteira. Ao emitir, a foto fica travada até o próximo ano.
*/
(function (AF) {
  'use strict';
  const { D, esc, iniciais, guia, painel, lista, pill, botao, link, acoes } = AF;

  /* ===== FOTOS E CARTEIRAS ===== */
  AF.estado.lote = null; // { lista, feitos, parar }
  AF.TELAS.carteiras = () => {
    const P = D.pessoas;
    const prontas = P.filter((p) => p.foto === 'ENVIADA' && !p.carteira);
    const semFoto = P.filter((p) => p.foto !== 'ENVIADA');
    const emitidas = P.filter((p) => p.carteira);
    const L = AF.estado.lote;
    const grupo = (titulo, itens, extra) => itens.length ? '<p class="af-titulo-secao">' + titulo + ' (' + itens.length + ')</p>' + lista(itens.map((p) =>
      '<a class="af-linha qs-linha" href="#/pessoa/' + p.id + '">' + AF.fotoPessoa(p, 'qs-mini') + '<span><span class="af-nome">' + esc(p.nome) + '</span><span class="af-sub">' + esc(p.cargo) + (extra ? ' · ' + extra(p) : '') + '</span></span><span class="af-seta" aria-hidden="true">›</span></a>')) : '';
    return {
      titulo: 'Fotos e carteiras', lugar: 'carteiras', caminho: [['Fotos e carteiras']],
      html: guia('quadro-servidores-03', 'A <b>carteira</b> identifica o servidor na presença das formações e garante a meia-entrada. <b>Sem foto, não há carteira.</b> Ao emitir, a foto fica travada até o próximo ano.') +
        '<div class="af-numeros"><span><b>' + emitidas.length + '</b><span>com carteira ' + D.anoCarteira + '</span></span><span><b>' + prontas.length + '</b><span>com foto, esperando a carteira</span></span><span><b>' + semFoto.length + '</b><span>sem foto</span></span></div>' +
        painel('Emitir', 'Emitir as carteiras de quem já tem foto',
          (L ? '<p class="af-passos">' + (L.fim ? 'Pronto: ' : 'Emitindo ') + L.feitos + ' de ' + L.lista.length + ' ' + AF.barra(L.feitos, L.lista.length) + '</p>' +
              (L.fim ? '<p>' + L.feitos + (L.feitos === 1 ? ' carteira pronta' : ' carteiras prontas') + ', 4 por folha A4 deitada (' + Math.ceil(L.feitos / 4) + (Math.ceil(L.feitos / 4) === 1 ? ' folha' : ' folhas') + ').</p>' +
                acoes(botao('abrirPdf', 'Abrir o PDF para imprimir', 'button-primary'), botao('abrirPdf', 'Baixar o PDF', 'button-ghost', ' data-baixar="1"'), botao('loteFechar', 'Fechar', 'button-ghost'))
                : '<p class="af-quando">Não feche esta tela. Cada carteira leva alguns segundos.</p>' + acoes(botao('loteParar', 'Parar', 'button-ghost')))
            : (prontas.length ? '<p>' + prontas.length + (prontas.length === 1 ? ' pessoa tem' : ' pessoas têm') + ' foto e ainda não têm a carteira de ' + D.anoCarteira + '.</p>' + acoes(botao('loteEmitir', 'Emitir ' + prontas.length + (prontas.length === 1 ? ' carteira' : ' carteiras')))
              : '<p>Ninguém com foto esperando a carteira.</p>')) +
          '<details class="af-filtros"><summary>Como imprimir a carteira</summary><ol class="af-passo-a-passo">' +
            '<li>Imprima antes a <b>página de teste</b> e meça a régua do rodapé: ela precisa ter exatamente <b>10 cm</b>.</li>' +
            '<li>Na janela de impressão: papel <b>A4</b>, <b>paisagem</b>, escala <b>100%</b>, <b>Gráficos de fundo</b> ligado, margens <b>Nenhuma</b> e qualidade alta.</li>' +
            '<li>Papel: <b>couché fosco ou fotográfico fosco de 170 a 180 g/m²</b>. Sulfite comum não é recomendado.</li>' +
            '<li>Cada folha tem 4 carteiras. Recorte, dobre no meio (marcas tracejadas) e plastifique (125 micras).</li></ol>' +
            acoes(botao('paginaTeste', 'Imprimir a página de teste', 'button-ghost')) + '</details>') +
        painel('Quadro', 'Como está cada pessoa',
          grupo('Com foto, esperando a carteira', prontas, () => 'foto ok') +
          grupo('Sem foto', semFoto, (p) => p.foto === 'RECUSADA' ? 'foto recusada' : 'falta a foto') +
          grupo('Com carteira ' + D.anoCarteira, emitidas, (p) => 'emitida em ' + p.carteira) +
          '<p class="af-quando">A foto pode vir pelo <a href="#/formulario">formulário da carteira</a> (o próprio servidor manda pelo celular) ou ser tirada pela escola, na página da pessoa.</p>')
    };
  };
  let loteT;
  AF.ACOES.loteEmitir = () => {
    const lista = D.pessoas.filter((p) => p.foto === 'ENVIADA' && !p.carteira);
    AF.estado.lote = { lista, feitos: 0, fim: false }; AF.desenhar(true);
    const passo = () => {
      const L = AF.estado.lote; if (!L || L.fim) return;
      L.lista[L.feitos].carteira = AF.hojeBR(); L.feitos++;
      if (L.feitos >= L.lista.length) { L.fim = true; AF.registrar('emitiu ' + L.feitos + ' carteiras'); }
      AF.desenhar(true); if (!L.fim) loteT = setTimeout(passo, 700);
    };
    loteT = setTimeout(passo, 700);
  };
  AF.ACOES.abrirPdf = () => AF.aviso('No teste o PDF não é gerado: o de verdade vem do modelo do Drive, 4 carteiras por folha.');
  AF.ACOES.loteParar = () => { clearTimeout(loteT); if (AF.estado.lote) AF.estado.lote.fim = true; AF.desenhar(true); };
  AF.ACOES.loteFechar = () => { AF.estado.lote = null; AF.desenhar(true); };

  // Página de teste: 4 áreas do tamanho da carteira e uma régua de 10 cm, para conferir a impressora
  AF.ACOES.paginaTeste = () => {
    const H = 96, W = H * 566 / 396, MX = (297 - 2 * W) / 3, MY = (210 - 2 * H) / 3;
    const pos = (k) => ({ x: MX + (k % 2) * (W + MX), y: MY + Math.floor(k / 2) * (H + MY) });
    const caixas = [0, 1, 2, 3].map((k) => { const p = pos(k); return '<div style="position:absolute;left:' + p.x + 'mm;top:' + p.y + 'mm;width:' + W + 'mm;height:' + H + 'mm;border:.3mm dashed #9bb0c8;display:grid;place-items:center;font:11pt Arial;color:#486282;text-align:center">Área da carteira<br>' + (W / 10).toFixed(1).replace('.', ',') + ' × ' + (H / 10).toFixed(1).replace('.', ',') + ' cm</div>'; }).join('');
    const w = window.open('', '_blank');
    if (!w) { AF.aviso('O navegador bloqueou a nova aba. Permita janelas deste site e tente de novo.'); return; }
    w.document.write('<!doctype html><meta charset="utf-8"><title>Página de teste da carteira</title><style>@page{size:A4 landscape;margin:0}body{margin:0}.f{position:relative;width:297mm;height:210mm}</style>' +
      '<div class="f">' + caixas + '<div style="position:absolute;left:' + MX + 'mm;bottom:1.2mm;font:7pt Arial;color:#555"><b style="display:inline-block;width:100mm;border-top:.3mm solid #000;vertical-align:middle;margin-right:2mm"></b>10 cm — confira com a régua</div></div><script>print()<\/script>');
    w.document.close();
  };

  /* ===== FORMULÁRIO DA CARTEIRA ===== */
  AF.estado.verConferidas = false;
  AF.TELAS.formulario = (partes) => {
    const caminho = [['Formulário da carteira']];
    if (partes[1]) {
      const r = D.respostas.find((x) => x.id === partes[1]); const p = r && AF.pessoa(r.p);
      if (!r) return { titulo: 'Resposta', lugar: 'formulario', caminho, html: guia('404', 'Não achei essa resposta.') };
      return {
        titulo: 'Conferir resposta', lugar: 'formulario', caminho: [['Formulário da carteira', '#/formulario'], [r.nome]],
        html: guia('camera', 'Confira: <b>é a pessoa?</b> Rosto de frente, fundo claro, sem óculos escuros ou boné. Ao usar, a foto é cortada no formato da carteira.') +
          '<section class="panel qs-resp"><span class="qs-foto qs-sem-foto qs-foto-exemplo" aria-label="Foto enviada (no teste, sem foto)">' + esc(iniciais(r.nome)) + '<small>foto enviada</small></span>' +
            '<dl class="data-list">' + [['Nome informado', r.nome], ['Local de trabalho informado', r.local], ['Cargo ou função informado', r.cargo], ['Aniversário (dia/mês)', r.nascimento], ['Respondeu em', r.data]]
              .map((x) => '<div><dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd></div>').join('') + '</dl></section>' +
          (p ? '' : '<p class="notice is-warning">Esta pessoa não está no quadro da escola. Inclua antes de usar a foto.</p>') +
          '<section class="panel"><p>Quem está conferindo: <b>' + esc(AF.usuario.nome) + '</b>.</p>' +
          (r.situacao === 'NOVA' ? acoes(p ? botao('usarResposta', 'Usar esta foto', 'button-primary', ' data-id="' + r.id + '"') : '', botao('recusarResposta', 'Recusar (pedir outra)', 'button-ghost', ' data-id="' + r.id + '"'), link('#/formulario', 'Voltar à lista', 'button-ghost'))
            : '<p>' + (r.situacao === 'USADA' ? pill('pill-ok', 'Foto usada') : pill('pill-danger', 'Recusada')) + '</p>' + acoes(link('#/formulario', 'Voltar à lista', 'button-ghost'))) + '</section>'
      };
    }
    const todas = AF.estado.verConferidas; const itens = D.respostas.filter((r) => todas || r.situacao === 'NOVA');
    const msg = 'Olá! Para fazer a sua Carteira Funcional e de Benefícios ' + D.anoCarteira + ', responda pelo celular o formulário da SEMEC e envie uma foto (rosto de frente, fundo claro, sem óculos escuros ou boné):\n' + D.formulario.link + '\n\n' + D.escola;
    const SIT = { NOVA: pill('pill-waiting', 'Nova'), USADA: pill('pill-ok', 'Foto usada'), RECUSADA: pill('pill-danger', 'Recusada') };
    return {
      titulo: 'Formulário da carteira', lugar: 'formulario', caminho,
      html: guia('quadro-servidores-06', 'Mande este link aos servidores do quadro. Cada um manda <b>pelo celular</b> a foto e os dados. As respostas aparecem aqui para a escola <b>conferir e usar a foto</b>.') +
        painel('1. Mandar', 'Link do formulário', '<div class="qs-link"><input type="text" readonly value="' + esc(D.formulario.link) + '" aria-label="Link do formulário"></div>' +
          acoes(botao('copiarLinkForm', 'Copiar o link', 'button-ghost'), botao('copiarMsgForm', 'Copiar a mensagem pronta', 'button-primary')) +
          '<details class="af-filtros"><summary>Ver a mensagem pronta</summary><textarea class="af-texto" readonly rows="6">' + esc(msg) + '</textarea></details>') +
        painel('2. Conferir', 'Respostas', '<div class="af-chips"><button class="af-chip" type="button" data-acao="verConferidas" data-v="0" aria-pressed="' + (!todas) + '">Só as novas</button><button class="af-chip" type="button" data-acao="verConferidas" data-v="1" aria-pressed="' + todas + '">Todas</button></div>' +
          lista(itens.map((r) => '<a class="af-linha" href="#/formulario/' + r.id + '"><span class="af-ini">' + esc(iniciais(r.nome)) + '</span><span><span class="af-nome">' + esc(r.nome) + '</span><span class="af-sub">Respondeu em ' + esc(r.data) + (AF.pessoa(r.p) ? '' : ' · não está no quadro') + '</span><span class="qs-pills">' + SIT[r.situacao] + '</span></span><span class="af-seta" aria-hidden="true">›</span></a>'),
            '<p class="af-quando">' + (D.respostas.length ? 'Tudo conferido. Toque em <b>Todas</b> para ver as já conferidas.' : 'Nenhuma resposta ainda.') + '</p>'), String(D.respostas.filter((r) => r.situacao === 'NOVA').length) + ' novas')
    };
  };
  AF.ACOES.verConferidas = (el) => { AF.estado.verConferidas = el.dataset.v === '1'; AF.desenhar(true); };
  AF.ACOES.copiarLinkForm = () => AF.copiar(D.formulario.link, 'Link copiado.');
  AF.ACOES.copiarMsgForm = () => AF.copiar('Olá! Para fazer a sua Carteira Funcional e de Benefícios ' + D.anoCarteira + ', responda pelo celular o formulário da SEMEC e envie uma foto (rosto de frente, fundo claro, sem óculos escuros ou boné):\n' + D.formulario.link + '\n\n' + D.escola, 'Mensagem copiada. Agora é só colar no WhatsApp da escola.');
  AF.ACOES.usarResposta = (el) => {
    const r = D.respostas.find((x) => x.id === el.dataset.id); const p = AF.pessoa(r.p);
    if (p.carteira) { AF.aviso('A carteira de ' + D.anoCarteira + ' já foi emitida: a foto só muda no próximo ano.'); return; }
    r.situacao = 'USADA'; p.foto = 'ENVIADA'; p.fotoData = AF.hojeBR();
    AF.registrar('usou a foto do formulário de ' + p.nome); AF.aviso('Foto salva. ' + p.nome.split(' ')[0] + ' já pode receber a carteira.'); location.hash = '#/formulario';
  };
  AF.ACOES.recusarResposta = (el) => {
    const r = D.respostas.find((x) => x.id === el.dataset.id); r.situacao = 'RECUSADA';
    AF.registrar('recusou a resposta do formulário de ' + r.nome); AF.aviso('Resposta recusada. Peça para a pessoa responder de novo com outra foto.'); location.hash = '#/formulario';
  };
})(window.AF);
