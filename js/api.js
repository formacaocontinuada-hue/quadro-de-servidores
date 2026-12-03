/*
  LIGAÇÃO COM O APPS SCRIPT
  - Se js/config.js tiver o endereço do Apps Script (API), as telas usam os dados de verdade.
  - Se estiver vazio, tudo funciona com os dados de exemplo (modo teste).
  Aqui só trocamos "de onde vêm os dados" e "o que acontece ao salvar": as telas são as mesmas.
*/
(function (AF) {
  'use strict';
  const URL_API = ((window.QS_CONFIG || {}).API || '').trim();
  if (!URL_API) return; // modo teste: fica tudo com o exemplo

  const { D } = AF;
  AF.modoTeste = false;
  document.documentElement.classList.add('qs-api'); // esconde as dicas do teste
  const $ = (id) => document.getElementById(id);

  /* ---------- carregando ---------- */
  let nCarregando = 0;
  function carregando(on, texto) {
    nCarregando += on ? 1 : -1; if (nCarregando < 0) nCarregando = 0;
    let el = $('carregando');
    if (!el) { el = document.createElement('div'); el.id = 'carregando'; el.className = 'qs-carregando'; el.setAttribute('role', 'status'); el.innerHTML = '<div><img src="' + AF.mascote('sincronizando') + '" alt=""><p></p></div>'; document.body.appendChild(el); }
    el.querySelector('p').textContent = texto || 'Carregando…';
    el.hidden = nCarregando === 0;
  }
  AF.carregando = carregando;

  /* ---------- chamada ---------- */
  function token() { return (AF.prof && AF.prof.token) || (AF.acesso && AF.acesso.token) || ''; }
  AF.api = function (acao, dados, texto) {
    if (texto) carregando(true, texto);
    // text/plain: o navegador não precisa de "permissão prévia" para chamar o Apps Script
    return fetch(URL_API, { method: 'POST', body: JSON.stringify(Object.assign({ acao, token: token() }, dados || {})) })
      .then((r) => r.json())
      .catch(() => { throw new Error('Sem conexão com o Portal agora. Confira a internet e tente de novo.'); })
      .then((r) => {
        if (r.ok) return r.dados;
        if (r.sair) { sairLocal(); AF.desenhar(); }
        throw new Error(r.erro || 'Não deu certo. Tente de novo.');
      })
      .finally(() => { if (texto) carregando(false); });
  };
  const falhou = (e) => AF.aviso(e.message);
  function sairLocal() {
    AF.gravar('ae-acesso', null); AF.gravar('ae-usuario', null); AF.gravar('qs-professor', null);
    AF.acesso = null; AF.usuario = null; AF.prof = null; AF.estado.entrada = { passo: 'quem' };
  }

  /* ---------- dados do quadro → formato das telas ---------- */
  function aplicarQuadro(q) {
    D.anoCarteira = q.anoCarteira;
    D.pessoas = q.atuando.map((p) => {
      const antes = (D.pessoas || []).find((x) => x.id === p.idAtuacao) || {};
      return { id: p.idAtuacao, nome: p.nome, cargo: p.cargo, vinculo: p.vinculo, email: p.emailInst, foto: p.foto, carteira: p.carteira || '',
        fotoUrl: p.foto === 'ENVIADA' ? antes.fotoUrl || '' : '' };
    });
    D.saiu = q.saiu.map((p) => ({ id: p.idAtuacao, nome: p.nome, cargo: p.cargo, vinculo: p.vinculo, ate: p.ate }));
    D.equipe = q.gestores || D.equipe;
    D.revisao = q.revisao || { ultima: '', por: '' };
    D.respostasNovas = q.respostasNovas || 0;
    if (!D.respostas || !D.respostas._daApi) { D.respostas = Array.from({ length: D.respostasNovas }, (_, i) => ({ id: '_' + i, situacao: 'NOVA', nome: '', p: '' })); D.respostas._contagem = true; }
  }
  function aplicarProfessor(P) {
    D.perfilProfessor = {}; D.perfilProfessor[P.id] = {
      nome: P.nome, cargo: P.cargo, escola: P.escola, vinculo: P.vinculo, aniversario: P.aniversario, contato: P.contato,
      codigoQR: P.carteira ? P.carteira.qr : '', certificados: P.certificados || [], externos: P.externos || [], metas: P.metas || []
    };
    D.professores = [{ p: P.id, email: P.email }];
    D.anoCarteira = P.anoCarteira; D.ano = P.ano;
    D.pessoas = [{ id: P.id, nome: P.nome, foto: P.situacaoFoto, fotoUrl: P.foto, carteira: P.carteira ? (P.carteira.data || 'emitida') : '' }];
    AF.prof.p = P.id;
  }

  /* ---------- antes da primeira tela ---------- */
  AF.preparar = function () {
    if (AF.acesso && !AF.acesso.token) { AF.acesso = null; AF.usuario = null; } // entrada antiga (sem código): entra de novo
    if (AF.prof && !AF.prof.token) AF.prof = null;
    if (AF.prof) return AF.api('professor.perfil', null, 'Abrindo o seu perfil…').then(aplicarProfessor);
    if (AF.acesso) {
      return AF.api('quadro.inicio', null, 'Abrindo o quadro…').then((r) => {
        D.escola = r.escola; D.cargos = r.cargos; D.vinculos = r.vinculos; D.formulario = { link: r.formCarteira, ligado: r.respostasLigadas };
        aplicarQuadro(r.quadro);
        if (AF.usuario && !D.equipe.some((g) => g.id === AF.usuario.id)) { AF.usuario = null; AF.gravar('ae-usuario', null); }
      });
    }
    return AF.api('entrada.escolas', null, 'Abrindo…').then((r) => { D.escolas = r.escolas.map((e) => Object.assign(e, { detalhe: e.detalhe.length > 5 ? e.detalhe : '' })); });
  };
  const recarregar = () => AF.preparar().then(() => AF.desenhar(), falhou);

  /* ---------- entrada ---------- */
  AF.ACOES.escolherEscola = (el) => {
    const id = el.dataset.id;
    AF.api('entrada.codigoEscola', { idEscola: id }, 'Mandando o código…').then((r) => {
      const u = D.escolas.find((x) => x.id === id); if (r.email) u.email = r.email;
      AF.estado.entrada = { passo: 'codigoEscola', escola: id }; AF.desenhar();
      setTimeout(() => { const c = $('eCodigo'); if (c) c.focus(); }, 50);
    }, falhou);
  };
  AF.ACOES.reenviarCodigo = () => {
    const E = AF.estado.entrada;
    const p = E.passo === 'codigoProf' ? AF.api('entrada.codigoProfessor', { email: E.usuarioEmail }, 'Mandando de novo…') : AF.api('entrada.codigoEscola', { idEscola: E.escola }, 'Mandando de novo…');
    p.then(() => AF.aviso('Mandei um código novo. Olhe também a caixa de spam.'), falhou);
  };
  AF.ACOES.pedirCodigoProf = () => {
    const v = $('pEmail').value.trim().toLowerCase().replace(/@.*$/, '');
    if (!/^[a-z0-9._-]{3,}$/.test(v)) { AF.aviso('Digite a parte do e-mail antes do @, por exemplo: nome.sobrenome'); return; }
    AF.api('entrada.codigoProfessor', { email: v }, 'Mandando o código…').then((r) => {
      AF.estado.entrada = { passo: 'codigoProf', usuarioEmail: v, emailMostrar: r.email }; AF.desenhar();
      setTimeout(() => { const c = $('eCodigo'); if (c) c.focus(); }, 50);
    }, falhou);
  };
  AF.ACOES.conferirCodigo = (el) => {
    const codigo = $('eCodigo').value.replace(/\D/g, '');
    if (codigo.length !== 6) { AF.aviso('O código tem 6 números.'); return; }
    const E = AF.estado.entrada; const prof = el.dataset.de === 'professor';
    AF.api('entrada.conferir', prof ? { tipo: 'professor', email: E.usuarioEmail, codigo } : { tipo: 'escola', idEscola: E.escola, codigo }, 'Conferindo…').then((r) => {
      if (prof) { AF.prof = { p: '', token: r.token, ate: r.ate }; AF.gravar('qs-professor', AF.prof); }
      else { AF.acesso = { escola: r.escola.id, nome: r.escola.nome, ate: r.ate, token: r.token }; AF.gravar('ae-acesso', AF.acesso); D.escola = r.escola.nome; D.equipe = r.equipe; }
      AF.estado.entrada = { passo: 'quem' }; location.hash = '#/inicio';
      return recarregar();
    }, falhou);
  };

  /* ---------- certificados do professor: ver e baixar o PDF ---------- */
  AF.abrirPdf = (id, baixar) => {
    const jan = baixar ? null : window.open('', '_blank');
    AF.api('cert.pdf', { id }, baixar ? 'Baixando o certificado…' : 'Abrindo o certificado…').then((r) => {
      const bin = atob(r.pdf); const bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const nome = r.nome || 'Certificado.pdf';
      return AF.pdfComTitulo(bytes, r.titulo || nome.replace(/\.pdf$/i, '')).then((pronto) => {
        const arq = new Blob([pronto], { type: 'application/pdf' });
        // Ver: o nome do arquivo vai junto (quem salvar pelo visualizador já recebe o nome certo).
        const url = URL.createObjectURL(typeof File === 'function' ? new File([arq], nome, { type: 'application/pdf' }) : arq);
        if (baixar) { const a = document.createElement('a'); a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove(); }
        else if (jan) { try { jan.document.title = nome; } catch (e) {} jan.location.href = url; } else window.open(url, '_blank');
        setTimeout(() => URL.revokeObjectURL(url), 120000);
      });
    }).catch((e) => { if (jan) jan.close(); falhou(e); });
  };
  /* O PDF sai do Drive com um título interno de rascunho (TEMP_CERT_…). Troca pelo nome do certificado; se não der, abre como veio. */
  let pdfLibTitulo = null;
  AF.pdfComTitulo = (bytes, titulo) => {
    if (!pdfLibTitulo) pdfLibTitulo = window.PDFLib ? Promise.resolve(window.PDFLib) : new Promise((ok, falha) => {
      const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js';
      s.onload = () => ok(window.PDFLib); s.onerror = () => { pdfLibTitulo = null; falha(new Error('sem pdf-lib')); }; document.head.appendChild(s);
    });
    return pdfLibTitulo.then((L) => L.PDFDocument.load(bytes, { updateMetadata: false })).then((doc) => {
      doc.setTitle(titulo, { showInWindowTitleBar: true }); doc.setProducer('Portal SEMEC'); doc.setCreator('Portal SEMEC');
      return doc.save();
    }).catch(() => bytes);
  };
  const testeOriginal = AF.ACOES.teste;
  AF.ACOES.teste = (el, ev) => {
    const t = el.dataset.t;
    if ((t === 'abrir' || t === 'baixar') && el.dataset.id) return AF.abrirPdf(el.dataset.id, t === 'baixar');
    return testeOriginal ? testeOriginal(el, ev) : AF.aviso('Ainda não disponível.');
  };

  /* ---------- fotos ---------- */
  const telaPessoa = AF.TELAS.pessoa;
  AF.TELAS.pessoa = (partes) => {
    const t = telaPessoa(partes); const p = AF.pessoa(partes[1]);
    if (p && p.foto === 'ENVIADA' && !p.fotoUrl && !p._buscando) {
      p._buscando = true;
      AF.api('quadro.foto', { idAtuacao: p.id }).then((e) => { p.fotoUrl = e.foto.imagem || ''; p.fotoData = e.foto.data; AF.desenhar(true); }, () => {}).finally(() => { p._buscando = false; });
    }
    return t;
  };
  const depoisFoto = (r, msg) => { aplicarQuadro(r.quadro); AF.estado.fotoNova = null; AF.aviso(msg); AF.desenhar(true); };
  AF.ACOES.salvarFoto = (el) => AF.api('quadro.enviarFoto', { idAtuacao: el.dataset.id, idGestor: AF.usuario.id, imagem: AF.estado.fotoNova.url }, 'Salvando a foto…')
    .then((r) => depoisFoto(r, 'Foto salva. Agora já dá para emitir a carteira.'), falhou);
  AF.ACOES.recusarFoto = (el) => AF.api('quadro.recusarFoto', { idAtuacao: el.dataset.id, idGestor: AF.usuario.id }, 'Recusando a foto…')
    .then((r) => depoisFoto(r, 'Foto recusada. Escolha outra ou peça para a pessoa mandar pelo formulário.'), falhou);

  /* ---------- carteiras (PDF) ---------- */
  let pdfLib = null;
  function carregarPdfLib() {
    if (window.PDFLib) return Promise.resolve(window.PDFLib);
    if (pdfLib) return pdfLib;
    pdfLib = new Promise((ok, falha) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js'; s.onload = () => ok(window.PDFLib); s.onerror = () => falha(new Error('Não consegui preparar o PDF agora. Confira a internet.')); document.head.appendChild(s); });
    return pdfLib;
  }
  // 4 carteiras por folha A4 deitada, cada uma na proporção do modelo do Drive (566 × 396 pt), com marcas de dobra e régua de 10 cm
  async function montarPdf(carteiras) {
    const { PDFDocument, StandardFonts, PrintScaling, rgb } = await carregarPdfLib();
    const mm = (v) => v * 72 / 25.4; const H = 96, W = H * 566 / 396, MX = (297 - 2 * W) / 3, MY = (210 - 2 * H) / 3;
    const pos = (k) => ({ x: MX + (k % 2) * (W + MX), y: MY + Math.floor(k / 2) * (H + MY) });
    const doc = await PDFDocument.create(); doc.setTitle('Carteiras Funcionais');
    const fonte = await doc.embedFont(StandardFonts.Helvetica); const cinza = rgb(0.53, 0.53, 0.53); let pag = null;
    for (let i = 0; i < carteiras.length; i++) {
      const k = i % 4;
      if (k === 0) {
        pag = doc.addPage([mm(297), mm(210)]);
        pag.drawLine({ start: { x: mm(MX), y: mm(3) }, end: { x: mm(MX + 100), y: mm(3) }, thickness: 0.8 });
        pag.drawText('10 cm — confira com a régua · tracinhos = linha de dobra', { x: mm(MX + 102), y: mm(2.2), size: 7, font: fonte, color: cinza });
      }
      const bytes = Uint8Array.from(atob(carteiras[i].pdf), (c) => c.charCodeAt(0));
      const [modelo] = await doc.embedPdf(bytes, [0]);
      const p = pos(k), base = 210 - p.y - H, meio = mm(p.x + W / 2);
      pag.drawPage(modelo, { x: mm(p.x), y: mm(base), width: mm(W), height: mm(H) });
      [[base + H + 0.5, base + H + 2.5], [base - 2.5, base - 0.5]].forEach(([y1, y2]) => pag.drawLine({ start: { x: meio, y: mm(y1) }, end: { x: meio, y: mm(y2) }, thickness: 0.5, color: cinza, dashArray: [2, 2] }));
    }
    doc.catalog.getOrCreateViewerPreferences().setPrintScaling(PrintScaling.None);
    return doc.save();
  }
  function abrirBytes(bytes, baixar) {
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    if (baixar) { const a = document.createElement('a'); a.href = url; a.download = 'Carteiras.pdf'; document.body.appendChild(a); a.click(); a.remove(); }
    else if (!window.open(url, '_blank')) AF.aviso('O navegador bloqueou a nova aba. Use "Baixar o PDF".');
    setTimeout(() => URL.revokeObjectURL(url), 120000);
  }
  function prontas(carteiras, msg) {
    carregando(true, 'Montando o PDF…');
    return montarPdf(carteiras).then((bytes) => { AF.estado.pdf = bytes; abrirBytes(bytes, false); if (msg) AF.aviso(msg); }, falhou).finally(() => carregando(false));
  }
  AF.ACOES.emitirUma = (el) => AF.api('quadro.emitir', { idAtuacao: el.dataset.id, idGestor: AF.usuario.id }, 'Emitindo a carteira (alguns segundos)…')
    .then((c) => prontas([c], 'Carteira emitida.').then(() => AF.api('quadro.listar').then((q) => { aplicarQuadro(q); AF.desenhar(true); })), falhou);
  AF.ACOES.reemitir = (el) => AF.api('quadro.emitir', { idAtuacao: el.dataset.id, idGestor: AF.usuario.id, reemitir: true }, 'Reemitindo a carteira…')
    .then((c) => prontas([c], 'Carteira reemitida. A anterior deixa de valer.').then(() => AF.api('quadro.listar').then((q) => { aplicarQuadro(q); AF.desenhar(true); })), falhou);
  AF.ACOES.imprimirUma = (el) => AF.api('quadro.imprimir', { idAtuacao: el.dataset.id, idGestor: AF.usuario.id }, 'Buscando a carteira…').then((c) => prontas([c]), falhou);
  AF.ACOES.abrirPdf = (el) => { if (AF.estado.pdf) abrirBytes(AF.estado.pdf, !!el.dataset.baixar); else AF.aviso('Nenhum PDF pronto.'); };
  // Lote: uma pessoa por chamada, com barra de progresso; ao terminar, um PDF só
  AF.ACOES.loteEmitir = () => {
    const lista = D.pessoas.filter((p) => p.foto === 'ENVIADA' && !p.carteira);
    const L = AF.estado.lote = { lista, feitos: 0, fim: false, prontas: [], falhas: [] }; AF.desenhar(true);
    const proxima = () => {
      if (L.fim || L.feitos >= L.lista.length) {
        L.fim = true; AF.desenhar(true);
        if (L.falhas.length) AF.aviso(L.falhas.length + ' carteira(s) não saíram. Abra a pessoa para ver o motivo.');
        AF.api('quadro.listar').then((q) => { aplicarQuadro(q); AF.desenhar(true); }, () => {});
        if (L.prontas.length) prontas(L.prontas);
        return;
      }
      const p = L.lista[L.feitos];
      AF.api('quadro.emitir', { idAtuacao: p.id, idGestor: AF.usuario.id }).then((c) => L.prontas.push(c), (e) => L.falhas.push(p.nome + ': ' + e.message))
        .finally(() => { L.feitos++; AF.desenhar(true); proxima(); });
    };
    proxima();
  };
  AF.ACOES.loteParar = () => { if (AF.estado.lote) AF.estado.lote.fim = true; };

  /* ---------- quadro ---------- */
  AF.ACOES.marcarSaida = (el) => AF.api('quadro.saida', { idAtuacao: el.dataset.id, idGestor: AF.usuario.id }, 'Salvando…')
    .then((q) => { aplicarQuadro(q); AF.aviso('Pronto. O cadastro e os certificados continuam guardados.'); location.hash = el.dataset.volta || '#/quadro'; AF.desenhar(); }, falhou);
  AF.ACOES.incluirCpf = () => {
    const el = $('iCpf'); const cpf = el.value.replace(/\D/g, '');
    if (cpf.length !== 11) { AF.aviso('Digite os 11 números do CPF.'); return; }
    AF.api('quadro.consultarCpf', { cpf }, 'Conferindo o CPF…').then((r) => {
      el.value = '';
      if (r.existe && r.jaNoQuadro) { AF.aviso(r.nome + ' já está no quadro desta escola.'); return; }
      // o CPF fica só na memória desta tela até incluir (não vai para o aparelho)
      AF.estado.incluir = { passo: 1, existe: r.existe, nome: r.existe ? r.nome : '', cpf };
      AF.desenhar();
    }, falhou);
  };
  AF.ACOES.incluirSalvar = () => {
    const I = AF.estado.incluir;
    AF.api('quadro.incluir', { cpf: I.cpf, nome: I.existe ? '' : I.nome, idCargo: I.cargo, vinculo: I.vinculo, idGestor: AF.usuario.id }, 'Incluindo no quadro…').then((q) => {
      aplicarQuadro(q); AF.estado.incluir = { passo: 0 };
      const p = D.pessoas.find((x) => x.nome.toUpperCase() === I.nome.toUpperCase());
      AF.aviso(I.nome + ' entrou no quadro. Agora falta a foto.'); location.hash = p ? '#/pessoa/' + p.id : '#/quadro';
    }, falhou);
  };
  AF.ACOES.revisaConcluir = () => AF.api('quadro.revisao', { idGestor: AF.usuario.id }, 'Salvando a revisão…')
    .then((q) => { aplicarQuadro(q); AF.estado.revisando = {}; AF.aviso('Revisão concluída. A próxima é daqui a 2 meses.'); AF.desenhar(); }, falhou);
  const copiarE = AF.ACOES.copiarEmails, baixarE = AF.ACOES.baixarEmails;
  AF.ACOES.copiarEmails = (el) => { copiarE(el); AF.api('quadro.repasseEmails', { forma: 'COPIAR' }).catch(() => {}); };
  AF.ACOES.baixarEmails = (el) => { baixarE(el); AF.api('quadro.repasseEmails', { forma: 'BAIXAR' }).catch(() => {}); };

  /* ---------- formulário da carteira ---------- */
  const telaForm = AF.TELAS.formulario;
  AF.TELAS.formulario = (partes) => {
    if (!D.formulario.ligado) return { titulo: 'Formulário da carteira', lugar: 'formulario', caminho: [['Formulário da carteira']], html: AF.guia('aguardando', 'O formulário da carteira ainda não está ligado. Avise o Contato Administrativo do Portal SEMEC.') };
    if (!D.respostas._daApi && !AF.estado.buscandoResp) {
      AF.estado.buscandoResp = true;
      AF.api('quadro.respostas').then((r) => {
        D.respostas = r.itens.map((i) => ({ id: i.chave, p: i.idAtuacao, nome: i.nome, data: i.data, situacao: i.situacao })); D.respostas._daApi = true; AF.desenhar(true);
      }, falhou).finally(() => { AF.estado.buscandoResp = false; });
    }
    if (partes[1]) {
      const r = D.respostas.find((x) => x.id === partes[1]);
      if (r && !r.detalhe && !r._buscando) {
        r._buscando = true;
        AF.api('quadro.resposta', { chave: r.id }).then((d) => { r.detalhe = d; Object.assign(r, { local: d.local, cargo: d.cargo, nascimento: d.nascimento }); AF.desenhar(true); }, falhou).finally(() => { r._buscando = false; });
      }
      const t = telaForm(partes);
      if (r && r.detalhe && r.detalhe.imagem) t.html = t.html.replace(/<span class="qs-foto qs-sem-foto qs-foto-exemplo"[^]*?<\/span>/, '<img class="qs-foto" src="' + r.detalhe.imagem + '" alt="Foto enviada pelo formulário">');
      if (r && r.detalhe && r.detalhe.motivo) t.html = t.html.replace('<section class="panel"><p>Quem está conferindo', '<p class="notice is-warning">' + AF.esc(r.detalhe.motivo) + '</p><section class="panel"><p>Quem está conferindo');
      return t;
    }
    return telaForm(partes);
  };
  function recortar(dataUrl) {
    return new Promise((ok, falha) => {
      const img = new Image();
      img.onload = () => { const alvo = 3 / 4, w = img.naturalWidth, h = img.naturalHeight; const cw = w / h > alvo ? h * alvo : w, ch = w / h > alvo ? h : w / alvo;
        const c = document.createElement('canvas'); c.width = 600; c.height = 800; c.getContext('2d').drawImage(img, (w - cw) / 2, (h - ch) / 2, cw, ch, 0, 0, 600, 800); ok(c.toDataURL('image/jpeg', 0.86)); };
      img.onerror = () => falha(new Error('Não consegui abrir esta foto.')); img.src = dataUrl;
    });
  }
  AF.ACOES.usarResposta = (el) => {
    const r = D.respostas.find((x) => x.id === el.dataset.id);
    if (!r.detalhe) { AF.aviso('Espere a foto carregar.'); return; }
    if (!r.detalhe.podeUsar) { AF.aviso(r.detalhe.motivo || 'Esta foto não pode ser usada.'); return; }
    recortar(r.detalhe.imagem).then((imagem) => AF.api('quadro.usarResposta', { chave: r.id, idGestor: AF.usuario.id, imagem }, 'Salvando a foto…')).then((x) => {
      aplicarQuadro(x.quadro); D.respostas = x.lista.itens.map((i) => ({ id: i.chave, p: i.idAtuacao, nome: i.nome, data: i.data, situacao: i.situacao })); D.respostas._daApi = true;
      AF.aviso('Foto salva. A pessoa já pode receber a carteira.'); location.hash = '#/formulario';
    }, falhou);
  };
  AF.ACOES.recusarResposta = (el) => AF.api('quadro.recusarResposta', { chave: el.dataset.id, idGestor: AF.usuario.id }, 'Salvando…').then((x) => {
    aplicarQuadro(x.quadro); D.respostas = x.lista.itens.map((i) => ({ id: i.chave, p: i.idAtuacao, nome: i.nome, data: i.data, situacao: i.situacao })); D.respostas._daApi = true;
    AF.aviso('Resposta recusada. Peça para a pessoa responder de novo com outra foto.'); location.hash = '#/formulario';
  }, falhou);

  /* ---------- professor ---------- */
  AF.ACOES.salvarDados = () => {
    const tel = $('dTel').value.trim(), email = $('dEmail').value.trim(), dia = $('dDia').value, mes = $('dMes').value;
    if (!tel && !email && !dia && !mes) { AF.aviso('Preencha o que quer mudar.'); return; }
    if ((dia && !mes) || (!dia && mes)) { AF.aviso('Escolha o dia e o mês do aniversário.'); return; }
    AF.api('professor.salvarDados', { telefone: tel, email, dia, mes }, 'Guardando…').then((P) => { aplicarProfessor(P); AF.aviso('Dados guardados. Obrigado!'); AF.desenhar(true); }, falhou);
  };
  AF.ACOES.salvarFotoProf = () => AF.api('professor.enviarFoto', { imagem: AF.estado.fotoProfNova }, 'Mandando a foto…')
    .then((P) => { aplicarProfessor(P); AF.estado.fotoProfNova = ''; AF.aviso('Foto enviada. A escola confere antes de emitir a carteira.'); AF.desenhar(true); }, falhou);
  AF.fotoProfessor = () => { const q = D.pessoas && D.pessoas[0]; return (q && q.fotoUrl) || ''; };
})(window.AF);
