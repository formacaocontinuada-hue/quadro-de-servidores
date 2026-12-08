/*
  PERFIL DO PROFESSOR — entra com o e-mail @professor (código no e-mail).
  Início · Minha carteira (digital, depois que a escola emitir) · Meus certificados · Histórico formativo
  · Calculadora da Formação (metas vêm das regras do ano) · Meus dados (foto, WhatsApp, e-mail de contato, aniversário).
  O professor só vê o que é dele. O CPF não aparece.
*/
(function (AF) {
  'use strict';
  const { D, esc, iniciais, guia, cartao, painel, lista, pill, botao, link, acoes, campo } = AF;
  // Título de exibição do seminário emitido com a antiga etiqueta da aba.
  const tituloCertificado = (nome) => /^cert[ _]+semalfa[ _]+2026$/i.test(String(nome || '').trim())
    ? 'Seminário AlfabetizaMT' : nome;
  const T = AF.TELAS_PROF = {};
  const CALCULADORA = 'https://formacaocontinuada-hue.github.io/calculadora-etapa1/?de=professor'; // abre nesta aba; o Voltar da Calculadora traz para cá
  // Formulário da carteira (o mesmo que a escola repassa). É do Google: abre em outra aba, depois de enviar é só fechar.
  const FORM_CARTEIRA = 'https://forms.gle/VdyqbNfHvVTnbWnV8';
  const formCarteira = () => FORM_CARTEIRA; // não usar D.formulario: no perfil do professor ele fica com o link de exemplo
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

  const eu = () => D.perfilProfessor[AF.prof.p];
  const noQuadro = () => D.pessoas.find((x) => x.id === AF.prof.p) || {};
  // O que o professor mudou (no teste, fica neste aparelho; de verdade, vai para o Apps Script)
  const meus = () => Object.assign({}, eu().contato, { aniversario: eu().aniversario }, AF.ler('qs-meus-' + AF.prof.p) || {});
  AF.fotoProfessor = () => (AF.ler('qs-meus-' + AF.prof.p) || {}).foto || noQuadro().fotoUrl || '';

  const foto = (cls) => { const f = AF.fotoProfessor(); return f ? '<img class="' + cls + '" src="' + f + '" alt="">' : '<span class="' + cls + ' qs-sem-foto" aria-hidden="true">' + esc(iniciais(eu().nome)) + '</span>'; };
  const ano = () => D.ano;
  const horasDoAno = () => eu().certificados.filter((c) => c.ano === ano()).reduce((s, c) => s + c.horas, 0);

  /* ===== INÍCIO ===== */
  T.inicio = () => {
    const P = eu(); const M = meus(); const niver = AF.ehAniversario(M.aniversario);
    const hora = new Date().getHours(); const saud = hora < 12 ? 'Bom dia' : (hora < 18 ? 'Boa tarde' : 'Boa noite');
    const carteira = noQuadro().carteira;
    return {
      titulo: 'Meu perfil formativo', lugar: 'inicio', caminho: [],
      html: (niver ? '<div class="af-aniver">' + guia(AF.figAniversario(AF.prof.p), '<b>Feliz aniversário, ' + esc(P.nome.split(' ')[0]) + '! 🎉</b> A Secretaria Municipal de Educação deseja um dia muito especial, com saúde, alegria e muitas conquistas.') + '</div>'
          : guia(hora < 12 ? 'bom-dia' : (hora < 18 ? 'boa-tarde' : 'boa-noite'), '<b>' + saud + ', ' + esc(P.nome.split(' ')[0]) + '!</b> Aqui está a sua vida formativa: carteira, certificados e as horas do ano.')) +
        '<section class="af-capa capa-azul">' + foto('af-foto-perfil') + '<div><h2>' + esc(P.nome) + '</h2><p>' + esc(P.cargo) + ' · ' + esc(P.escola) + '</p>' +
          '<p class="af-sobre">' + horasDoAno() + ' horas de formação em ' + ano() + '</p></div></section>' +
        '<div class="tool-grid">' +
          cartao('#/minha-carteira', 'qr-code', 'Minha carteira', carteira ? 'A carteira ' + D.anoCarteira + ' com o QR para a presença.' : 'Aparece aqui depois que a escola emitir.', true) +
          cartao('#/meus-certificados', 'central-certificados-02', 'Meus certificados', 'Ver e baixar os seus certificados.') +
          cartao('#/historico', 'em-dados-01', 'Histórico formativo', 'Tudo o que você fez, ano por ano.') +
          cartao('#/calculadora', 'calculadora', 'Calculadora da Formação', 'Quanto você já tem de formação em ' + ano() + '.') +
          cartao('#/meus-dados', 'editar-perfil', 'Meus dados', 'Foto, WhatsApp, e-mail de contato e aniversário.') +
          '<a class="tool-card" href="' + esc(formCarteira()) + '" target="_blank" rel="noopener"><img class="tool-card-icon" src="' + AF.mascote('quadro') + '" alt="" width="88" height="88">' +
            '<strong>Formulário da carteira</strong><small>' + (carteira ? 'A sua carteira já saiu. Use só se a escola pedir.' : 'Mande a foto e os dados da carteira pelo celular.') + ' Abre o formulário do Google em outra aba.</small></a>' +
        '</div>'
    };
  };

  /* ===== MINHA CARTEIRA (digital) ===== */
  T['minha-carteira'] = () => {
    const P = eu(); const q = noQuadro();
    if (!q.carteira) {
      return { titulo: 'Minha carteira', lugar: 'minha-carteira', caminho: [['Minha carteira']],
        html: guia('aguardando', 'A sua carteira de ' + D.anoCarteira + ' <b>ainda não foi emitida</b>. Ela aparece aqui depois que a escola emitir.') +
          painel('Como conseguir', 'O que falta', '<ol class="af-passo-a-passo"><li>A escola precisa ter a sua <b>foto</b> (você pode mandar pelo <a href="' + esc(formCarteira()) + '" target="_blank" rel="noopener">formulário da carteira</a> ou em <a href="#/meus-dados">Meus dados</a>).</li><li>Com a foto, a escola emite a carteira.</li><li>Pronto: ela aparece aqui e também sai impressa.</li></ol>' +
            '<p>Situação da foto: ' + (q.foto === 'ENVIADA' ? pill('pill-ok', 'enviada') : q.foto === 'RECUSADA' ? pill('pill-danger', 'recusada: mande outra') : pill('pill-waiting', 'falta')) + '</p>') };
    }
    return {
      titulo: 'Minha carteira', lugar: 'minha-carteira', caminho: [['Minha carteira']],
      html: guia('qr-code', 'Mostre esta tela na hora de registrar a <b>presença</b> nas formações. É a mesma carteira impressa que a escola entregou.') +
        '<section class="qs-carteira" aria-label="Carteira funcional e de benefícios">' +
          '<div class="qs-cart-topo"><img src="' + AF.PORTAL + 'assets/marca/brasao-tangara.webp" alt=""><span><small>Prefeitura Municipal de</small><b>Tangará da Serra</b><small>Secretaria Municipal de Educação</small></span></div>' +
          '<div class="qs-cart-meio">' + foto('qs-cart-foto') + '<div><h2>' + esc(P.nome) + '</h2><p>' + esc(P.cargo) + '</p><p>' + esc(P.escola) + '</p></div></div>' +
          '<div id="qrCarteira" class="qs-cart-qr" role="img" aria-label="QR da carteira"></div>' +
          '<div class="qs-cart-rodape"><span>Carteira Funcional<br>e de Benefícios</span><b>Validade<br>' + D.anoCarteira + '</b></div>' +
        '</section>' +
        '<p class="af-quando">Emitida pela escola em ' + esc(q.carteira) + '. O QR só serve para a presença: não tem CPF nem outro dado pessoal.' + (AF.modoTeste === false ? '' : ' No teste, o QR é de exemplo.') + '</p>' +
        acoes(botao('telaClara', 'Deixar a tela bem clara para ler o QR', 'button-ghost')),
      depois: () => desenharQR(P.codigoQR)
    };
  };
  function desenharQR(txt) {
    const alvo = document.getElementById('qrCarteira'); if (!alvo) return;
    const fazer = () => { try { alvo.innerHTML = ''; new window.QRCode(alvo, { text: txt, width: 190, height: 190, colorDark: '#062a5a', colorLight: '#ffffff' }); } catch (e) { alvo.textContent = txt; } };
    if (window.QRCode) { fazer(); return; }
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
    s.onload = fazer; s.onerror = () => { alvo.textContent = 'Sem internet para desenhar o QR agora.'; };
    document.head.appendChild(s);
  }
  AF.ACOES.telaClara = () => { document.body.classList.toggle('qs-claro'); AF.aviso(document.body.classList.contains('qs-claro') ? 'Tela clara ligada. Toque de novo para voltar.' : 'Tela normal.'); };

  /* ===== MEUS CERTIFICADOS ===== */
  T['meus-certificados'] = () => {
    const anos = [...new Set(eu().certificados.map((c) => c.ano))].sort((a, b) => b - a);
    return {
      titulo: 'Meus certificados', lugar: 'meus-certificados', caminho: [['Meus certificados']],
      html: guia('central-certificados-02', 'Aqui estão os seus certificados. Toque em <b>Ver</b> para abrir ou em <b>Baixar</b> para guardar. Algum certificado errado ou faltando? Peça para a escola pedir a correção.') +
        (anos.length ? '' : painel('Nenhum ainda', 'Seus certificados', '<p>Ainda não há certificados no seu nome. Se você participou de uma formação e o certificado não aparece, fale com a <b>equipe gestora da sua escola</b>: ela pede a correção pela Área da Escola.</p>' +
          acoes('<a class="button button-ghost" href="https://formacaocontinuada-hue.github.io/central-certificados-semec/" target="_blank" rel="noopener">Procurar na Central de Certificados</a>'))) +
        anos.map((a) => painel(String(a), 'Certificados de ' + a, eu().certificados.filter((c) => c.ano === a).map((c) =>
          AF.certLinha({ titulo: tituloCertificado(c.evento), meta: c.formacao + ' · ' + c.data + ' · ' + c.horas + ' horas',
            botoes: [{ acao: 'teste', txt: 'Ver', extra: ' data-t="abrir" data-id="' + esc(c.id) + '"' }, { acao: 'teste', txt: 'Baixar', extra: ' data-t="baixar" data-id="' + esc(c.id) + '"' }] })).join(''),
          eu().certificados.filter((c) => c.ano === a).reduce((s, c) => s + c.horas, 0) + ' horas')).join('') +
        ((eu().externos || []).length ? painel('De outra instituição', 'Certificados que a SEMEC não emite',
          '<p>Você esteve nestes eventos, mas o certificado é de <b>quem promoveu</b>. Ele foi enviado para o e-mail que você usou na inscrição. Procure também no spam e em "Promoções".</p>' +
          '<ul>' + eu().externos.map((x) => '<li><b>' + esc(x.evento) + '</b> — emitido pelo <b>' + esc(x.quem) + '</b>' +
            (x.email ? ', enviado para <b>' + esc(x.email) + '</b>' : '') + '.</li>').join('') + '</ul>' +
          '<p>A SEMEC não emite nem reenvia esses certificados. Se não achar o e-mail, fale com a instituição que promoveu o evento.</p>') : '')
    };
  };

  /* ===== HISTÓRICO FORMATIVO ===== */
  T.historico = () => {
    const anos = [...new Set(eu().certificados.map((c) => c.ano))].sort((a, b) => b - a);
    return {
      titulo: 'Histórico formativo', lugar: 'historico', caminho: [['Histórico formativo']],
      html: guia('em-dados-01', 'A sua trajetória de formação, ano por ano. Cada linha é uma formação com certificado.') +
        (anos.length ? '' : painel('Nenhum ainda', 'Seu histórico', '<p>O histórico aparece aqui quando houver certificados no seu nome, ano por ano.</p>' + acoes(link('#/meus-certificados', 'Ver Meus certificados', 'button-ghost')))) +
        anos.map((a) => {
          const itens = eu().certificados.filter((c) => c.ano === a);
          const porItem = {}; itens.forEach((c) => { porItem[c.formacao] = (porItem[c.formacao] || 0) + c.horas; });
          return painel(String(a), 'Ano de ' + a,
            '<div class="qs-resumo">' + Object.keys(porItem).map((k) => '<span><b>' + porItem[k] + ' h</b>' + esc(k) + '</span>').join('') + '</div>' +
            lista(itens.map((c) => '<div class="af-linha"><span><span class="af-nome">' + esc(tituloCertificado(c.evento)) + '</span><span class="af-sub">' + esc(c.formacao) + ' · ' + esc(c.data) + '</span></span><span class="af-horas">' + c.horas + ' h</span></div>')),
            itens.reduce((s, c) => s + c.horas, 0) + ' horas');
        }).join('')
    };
  };

  /* ===== CALCULADORA DA FORMAÇÃO ===== */
  T.calculadora = () => {
    const metas = eu().metas;
    const linhas = metas.map((m) => {
      const feito = eu().certificados.filter((c) => c.ano === ano() && c.formacao === m.item).reduce((s, c) => s + c.horas, 0);
      const pct = m.previsto ? Math.min(100, Math.round(100 * feito / m.previsto)) : 0;
      return '<div class="qs-calc"><div><b>' + esc(m.item) + '</b><span>' + feito + ' de ' + m.previsto + ' horas</span></div>' + AF.barra(Math.min(feito, m.previsto), m.previsto) + '<strong>' + pct + '%</strong></div>';
    }).join('');
    return {
      titulo: 'Calculadora da Formação', lugar: 'calculadora', caminho: [['Calculadora da Formação']],
      html: guia('calculadora', 'Quanto você já tem de formação em <b>' + ano() + '</b>, separado por item. A conta usa os seus certificados e as cargas previstas nas regras do ano.') +
        painel('Ano de ' + ano(), 'Sua formação no ano', (metas.length ? linhas : '<p>As metas do ano entram aqui quando as regras de ' + ano() + ' forem cadastradas. Enquanto isso, use a Calculadora completa.</p>') +
          '<p class="af-quando">A porcentagem é: horas que você fez ÷ horas previstas × 100. Falta algum certificado? Peça para a escola pedir a correção.</p>' +
          acoes('<a class="button button-ghost" href="' + CALCULADORA + '">Abrir a Calculadora completa</a>'))
    };
  };

  /* ===== MEUS DADOS ===== */
  AF.estado.fotoProfNova = '';
  T['meus-dados'] = () => {
    const P = eu(); const M = meus(); const q = noQuadro(); const travada = !!q.carteira;
    const [mm, dd] = (M.aniversario || '-').split('-');
    return {
      titulo: 'Meus dados', lugar: 'meus-dados', caminho: [['Meus dados']],
      html: guia('editar-perfil', 'Mantenha os seus dados de contato em dia. Eles servem para o Portal falar com você sobre formações e certificados.') +
        painel('Da Rede', 'Dados institucionais', '<dl class="data-list">' + [['Nome', P.nome], ['Cargo', P.cargo], ['Escola', P.escola], ['Vínculo', P.vinculo], ['E-mail institucional', D.professores.find((x) => x.p === AF.prof.p).email]]
            .map((r) => '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>').join('') + '</dl>' +
          '<p class="af-quando">Algum desses dados errado? Avise a escola ou o <a href="https://formacaocontinuada-hue.github.io/central-certificados-semec/entrar-em-contato.html?de=professor">Contato Administrativo do Portal SEMEC</a>.</p>') +
        painel('Foto', 'Minha foto', '<div class="qs-pessoa">' + (AF.estado.fotoProfNova ? '<img class="qs-foto" src="' + AF.estado.fotoProfNova + '" alt="Foto nova">' : foto('qs-foto')) + '<div>' +
          (travada ? '<p>A sua carteira de ' + D.anoCarteira + ' já foi emitida: a foto só muda no próximo ano.</p>'
            : (AF.estado.fotoProfNova ? '<p>Ficou boa? Rosto de frente, fundo claro, sem óculos escuros ou boné.</p>' + acoes(botao('salvarFotoProf', 'Mandar esta foto'), botao('descartarFotoProf', 'Escolher outra', 'button-ghost'))
              : '<p>A foto vai para a carteira. A escola confere antes de emitir.</p>' + acoes('<label class="button button-ghost qs-arquivo">Tirar ou escolher a foto<input type="file" accept="image/jpeg,image/png" capture="user" data-muda="fotoProfEscolhida"></label>'))) + '</div></div>') +
        painel('Contato', 'Como falar com você', '<div class="af-form">' +
          campo('WhatsApp', '<input type="tel" id="dTel" inputmode="tel" autocomplete="tel" placeholder="(65) 9 0000-0000" value="' + esc(M.telEditado || '') + '">', 'Agora: ' + esc(M.telefone || 'não informado') + '. Deixe em branco para não mudar.') +
          campo('E-mail de contato (pessoal)', '<input type="email" id="dEmail" inputmode="email" autocomplete="email" placeholder="seuemail@exemplo.com" value="' + esc(M.emailEditado || '') + '">', 'Agora: ' + esc(M.email || 'não informado') + '. Deixe em branco para não mudar.') +
          '<div class="af-dois">' + campo('Dia do aniversário', '<select id="dDia"><option value="">Dia</option>' + Array.from({ length: 31 }, (_, i) => '<option' + (Number(dd) === i + 1 ? ' selected' : '') + '>' + (i + 1) + '</option>').join('') + '</select>') +
            campo('Mês', '<select id="dMes"><option value="">Mês</option>' + MESES.map((m, i) => '<option value="' + (i + 1) + '"' + (Number(mm) === i + 1 ? ' selected' : '') + '>' + m + '</option>').join('') + '</select>') + '</div>' +
          '<p class="af-quando">Do aniversário guardamos só o dia e o mês, para o Portal dar os parabéns.</p>' +
          acoes(botao('salvarDados', 'Guardar os meus dados')) + '</div>') +
        painel('Conta', 'Este aparelho', '<p>Você entrou como <b>' + esc(P.nome) + '</b>. Este aparelho lembra de você por 30 dias.</p>' + acoes(botao('sairAparelho', 'Sair deste aparelho', 'button-ghost')))
    };
  };
  const guardarMeus = (mudou) => AF.gravar('qs-meus-' + AF.prof.p, Object.assign(AF.ler('qs-meus-' + AF.prof.p) || {}, mudou));
  AF.MUDANCAS.fotoProfEscolhida = (el) => {
    const a = el.files && el.files[0]; if (!a) return;
    AF.prepararFoto(a).then((url) => { AF.estado.fotoProfNova = url; AF.desenhar(true); }).catch((e) => AF.aviso(e.message));
  };
  AF.ACOES.descartarFotoProf = () => { AF.estado.fotoProfNova = ''; AF.desenhar(true); };
  AF.ACOES.salvarFotoProf = () => {
    guardarMeus({ foto: AF.estado.fotoProfNova }); const q = noQuadro(); if (q.id) { q.foto = 'ENVIADA'; q.fotoData = AF.hojeBR(); q.fotoUrl = AF.estado.fotoProfNova; }
    AF.estado.fotoProfNova = ''; AF.aviso('Foto enviada. A escola confere antes de emitir a carteira.'); AF.desenhar(true);
  };
  AF.ACOES.salvarDados = () => {
    const tel = document.getElementById('dTel').value.trim(); const em = document.getElementById('dEmail').value.trim();
    const d = document.getElementById('dDia').value; const m = document.getElementById('dMes').value;
    if (tel && tel.replace(/\D/g, '').length < 10) { AF.aviso('Confira o WhatsApp: com DDD, são 10 ou 11 números.'); return; }
    if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { AF.aviso('Confira o e-mail: parece incompleto.'); return; }
    if ((d && !m) || (!d && m)) { AF.aviso('Escolha o dia e o mês do aniversário.'); return; }
    const mudou = {};
    if (tel) mudou.telefone = tel.replace(/(\d{2})(\d)(\d{4})(\d{4})$/, '($1) $2 $3-$4');
    if (em) mudou.email = em;
    if (d && m) mudou.aniversario = String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    guardarMeus(mudou); AF.aviso('Dados guardados. Obrigado!'); AF.desenhar(true);
  };
})(window.AF);
