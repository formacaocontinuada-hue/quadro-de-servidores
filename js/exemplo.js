/*
  DADOS DE EXEMPLO — só para testar as telas do Quadro de servidores.
  Nomes, escolas e e-mails inventados. Nenhum dado real, nenhum CPF.
  Na versão de verdade, estes dados vêm do Apps Script (Base de Dados do Portal).
*/
window.EXEMPLO = (function () {
  const hoje = new Date();
  const mmdd = String(hoje.getMonth() + 1).padStart(2, '0') + '-' + String(hoje.getDate()).padStart(2, '0');
  return {
    ano: 2026,
    anoCarteira: 2027, // a carteira emitida agora vale até 2027 (regra do ano, vem do Apps Script)
    escola: 'CME Jardim das Flores',

    // Escolas: quem entra escolhe a escola e recebe um código no e-mail institucional dela (escondido aqui).
    escolas: [
      { id: 'u1', nome: 'CME Jardim das Flores', detalhe: 'Educação Infantil', email: 'cm•••••@edu.tangaradaserra.mt.gov.br' },
      { id: 'u2', nome: 'CME Primavera', detalhe: 'Educação Infantil', email: 'cm•••••@edu.tangaradaserra.mt.gov.br' },
      { id: 'u3', nome: 'CME Sol Nascente', detalhe: 'Educação Infantil', email: 'cm•••••@edu.tangaradaserra.mt.gov.br' },
      { id: 'u4', nome: 'EM Vale Verde', detalhe: 'Ensino Fundamental', email: 'em•••••@edu.tangaradaserra.mt.gov.br' },
      { id: 'u5', nome: 'EM Rio Claro', detalhe: 'Ensino Fundamental', email: 'em•••••@edu.tangaradaserra.mt.gov.br' }
    ],

    // Equipe gestora: só quem está nesta lista pode mexer no quadro
    equipe: [
      { id: 'g1', nome: 'Helena Martins', funcao: 'Diretora' },
      { id: 'g2', nome: 'Sílvia Ramos', funcao: 'Coordenadora pedagógica' },
      { id: 'g3', nome: 'Marcos Teixeira', funcao: 'Secretário escolar' }
    ],

    cargos: ['Professor(a)', 'Professor(a) de Educação Física', 'Monitor(a) de creche', 'Coordenador(a) pedagógico(a)', 'Diretor(a)', 'Secretário(a) escolar',
      'Apoio administrativo', 'Merendeiro(a)', 'Zelador(a)', 'Vigia', 'Estagiário(a)'],
    vinculos: ['Efetivo', 'Contratado', 'Comissionado', 'Estagiário', 'Terceirizado'],

    // Quem atua na escola. O CPF nunca vem para a tela.
    // foto: SEM | ENVIADA | RECUSADA · carteira: data em que foi emitida (vazio = não emitida)
    pessoas: [
      { id: 'p1', nome: 'Maria Aparecida Souza', cargo: 'Professor(a)', vinculo: 'Efetivo', email: 'maria.souza@professor.tangaradaserra.mt.gov.br', foto: 'ENVIADA', fotoData: '20/11/2026', carteira: '25/11/2026' },
      { id: 'p2', nome: 'Joana Lima', cargo: 'Professor(a)', vinculo: 'Efetivo', email: 'joana.lima@professor.tangaradaserra.mt.gov.br', foto: 'ENVIADA', fotoData: '28/11/2026', carteira: '' },
      { id: 'p3', nome: 'Paulo Rocha', cargo: 'Monitor(a) de creche', vinculo: 'Contratado', email: '', foto: 'SEM', carteira: '' },
      { id: 'p4', nome: 'Rosa Silva', cargo: 'Professor(a)', vinculo: 'Contratado', email: 'rosa.silva@professor.tangaradaserra.mt.gov.br', foto: 'RECUSADA', carteira: '' },
      { id: 'p5', nome: 'Teresa Andrade', cargo: 'Professor(a)', vinculo: 'Efetivo', email: 'teresa.andrade@professor.tangaradaserra.mt.gov.br', foto: 'ENVIADA', fotoData: '01/12/2026', carteira: '' },
      { id: 'p6', nome: 'Luciana Prado', cargo: 'Coordenador(a) pedagógico(a)', vinculo: 'Efetivo', email: 'luciana.prado@professor.tangaradaserra.mt.gov.br', foto: 'SEM', carteira: '' },
      { id: 'p7', nome: 'Daniel Costa', cargo: 'Apoio administrativo', vinculo: 'Terceirizado', email: '', foto: 'SEM', carteira: '' },
      { id: 'p8', nome: 'Camila Nunes', cargo: 'Estagiário(a)', vinculo: 'Estagiário', email: '', foto: 'ENVIADA', fotoData: '29/11/2026', carteira: '' }
    ],
    saiu: [
      { id: 'p20', nome: 'Antônio Ferreira', cargo: 'Vigia', vinculo: 'Contratado', ate: '14/10/2026' }
    ],

    // Cadastro da Rede (para a inclusão pelo CPF). No teste: CPF que termina em 00 já tem cadastro.
    rede: [{ final: '00', nome: 'Beatriz Gomes Pereira' }],

    // Respostas do formulário da carteira (foto e dados enviados pelo próprio servidor, pelo celular)
    formulario: { link: 'https://forms.gle/exemplo-carteira' },
    respostas: [
      { id: 'r1', p: 'p3', nome: 'Paulo Rocha', data: '30/11/2026', local: 'CME Jardim das Flores', cargo: 'Monitor de creche', nascimento: '12/05', situacao: 'NOVA' },
      { id: 'r2', p: 'p6', nome: 'Luciana Prado', data: '01/12/2026', local: 'CME Jardim das Flores', cargo: 'Coordenadora pedagógica', nascimento: '03/09', situacao: 'NOVA' },
      { id: 'r3', p: 'p1', nome: 'Maria Aparecida Souza', data: '19/11/2026', local: 'CME Jardim das Flores', cargo: 'Professora', nascimento: mmdd.split('-').reverse().join('/'), situacao: 'USADA' }
    ],

    // Revisão do quadro: a cada 2 meses a escola confere a lista
    revisao: { ultima: '2026-10-01', por: 'Helena Martins' },

    registro: [],

    /* ---------- PERFIL DO PROFESSOR (entra com o e-mail @professor) ---------- */
    professores: [
      { p: 'p1', email: 'ma•••••@professor.tangaradaserra.mt.gov.br', emailInteiro: 'maria.souza@professor.tangaradaserra.mt.gov.br' }
    ],
    perfilProfessor: {
      p1: {
        nome: 'Maria Aparecida Souza', cargo: 'Professora', escola: 'CME Jardim das Flores', vinculo: 'Efetivo',
        aniversario: mmdd, // no teste, ela faz aniversário hoje
        contato: { telefone: '(65) 9 9••••-••12', email: 'ma•••••@gmail.com' },
        codigoQR: 'TESTE-QS-0001',
        certificados: [
          { id: 'c1', evento: 'Etapa I — Formação em Rede', formacao: 'Etapa I', horas: 56, data: '12/11/2026', ano: 2026 },
          { id: 'c2', evento: 'VIII Seminário de Educação Infantil', formacao: 'Palestras e seminários', horas: 8, data: '25/11/2026', ano: 2026 },
          { id: 'c3', evento: 'Etapa II — Formação no Centro de Ensino', formacao: 'Etapa II', horas: 20, data: '28/11/2026', ano: 2026 },
          { id: 'c4', evento: 'Palestra Setembro Amarelo', formacao: 'Palestras e seminários', horas: 3, data: '11/09/2026', ano: 2026 },
          { id: 'c5', evento: 'Formação em Rede 2025', formacao: 'Etapa I', horas: 60, data: '10/12/2025', ano: 2025 }
        ],
        // Calculadora da Formação: as metas vêm das regras do ano (Área do Administrador), nada fixo no código
        metas: [
          { item: 'Etapa I', previsto: 60 },
          { item: 'Etapa II', previsto: 20 },
          { item: 'Palestras e seminários', previsto: 16 }
        ]
      }
    }
  };
})();
