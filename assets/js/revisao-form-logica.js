/* ============================================================================
   Formulário de revisão — as regras, sem tela.
   Separado de revisao-form.js para ser testado em Node (`node --test tests/revisao-form.test.mjs`):
   o que é obrigatório, o que vale como ano, km e dia, e o texto exato que chega no WhatsApp.
   No navegador vira `window.RevisaoForm`; no Node, `module.exports`.
   Spec: pruma-plataform, .planning/workstreams/tiradentes/SPEC-2026-12-23-site-form-revisao.md
   ========================================================================== */
(function (raiz) {
  'use strict';

  // A frase do começo é a que a Tina reconhece no Chatwoot (pruma-n8n-workflows, chatwoot.js).
  // É a mesma da janela de agendamento (montar.py, msg_revisao): mudar aqui é mudar lá também.
  var FRASE = 'Olá! Vim pelo site e quero agendar uma revisão.';
  var OUTRO = 'outro';
  var SEM_REVISAO = 'Não sei, quero orientação';
  var DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  var ANO_MINIMO = 1970;
  var KM_MAXIMO = 999999;

  var ERROS = {
    nome: 'Escreva seu nome.',
    modelo: 'Escolha o modelo da sua moto.',
    outro: 'Escreva o modelo da sua moto.',
    anoVazio: 'Escreva o ano da moto.',
    ano: 'Confira o ano da moto.',
    kmVazio: 'Escreva o km da moto.',
    km: 'Escreva só os números do km.',
    diaVazio: 'Escolha o dia da revisão.',
    diaPassado: 'Escolha um dia a partir de hoje.',
    domingo: 'A loja não abre no domingo. Escolha outro dia.'
  };

  function limpo(v) { return String(v == null ? '' : v).trim(); }

  /* "32.000" e "32000" viram 32000. Vírgula, sinal e letra não valem. */
  function lerKm(texto) {
    var t = limpo(texto).replace(/\s/g, '');
    if (!/^\d+$/.test(t) && !/^\d{1,3}(\.\d{3})+$/.test(t)) return null;
    var n = Number(t.replace(/\./g, ''));
    return n >= 0 && n <= KM_MAXIMO ? n : null;
  }

  function formatarKm(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function dois(n) { return ('0' + n).slice(-2); }

  /* O dia do visitante (a loja e quem agenda estão no mesmo fuso). */
  function isoDoDia(d) {
    return d.getFullYear() + '-' + dois(d.getMonth() + 1) + '-' + dois(d.getDate());
  }

  /* "2026-12-26" -> Date ao meio-dia, para o dia da semana não escorregar. */
  function dataDoIso(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(limpo(iso));
    return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12) : null;
  }

  function diaPorExtenso(iso) {
    var d = dataDoIso(iso);
    return d ? DIAS[d.getDay()] + ', ' + dois(d.getDate()) + '/' + dois(d.getMonth() + 1) : '';
  }

  /* Erros por campo; objeto vazio = pode enviar. `agora` existe para o teste fixar o dia. */
  function validar(dados, agora) {
    var d = dados || {};
    var hoje = agora || new Date();
    var erros = {};

    if (!limpo(d.nome)) erros.nome = ERROS.nome;

    if (!limpo(d.modelo)) erros.modelo = ERROS.modelo;
    else if (d.modelo === OUTRO && !limpo(d.outro)) erros.outro = ERROS.outro;

    var ano = limpo(d.ano);
    if (!ano) erros.ano = ERROS.anoVazio;
    else if (!/^\d{4}$/.test(ano) || Number(ano) < ANO_MINIMO || Number(ano) > hoje.getFullYear() + 1) erros.ano = ERROS.ano;

    if (!limpo(d.km)) erros.km = ERROS.kmVazio;
    else if (lerKm(d.km) === null) erros.km = ERROS.km;

    var dia = dataDoIso(d.dia);
    if (!limpo(d.dia) || !dia) erros.dia = ERROS.diaVazio;
    else if (limpo(d.dia) < isoDoDia(hoje)) erros.dia = ERROS.diaPassado;
    else if (dia.getDay() === 0) erros.dia = ERROS.domingo;

    return erros;
  }

  /* O texto que chega no WhatsApp da loja, no formato que o Thales usa com o cliente do anúncio. */
  function mensagem(dados) {
    var d = dados || {};
    var modelo = d.modelo === OUTRO ? limpo(d.outro) : limpo(d.modelo);
    return FRASE + '\n\n' +
      'NOME: ' + limpo(d.nome) + '\n' +
      'MODELO: ' + modelo + '\n' +
      'ANO: ' + limpo(d.ano) + '\n' +
      'KM TOTAL: ' + formatarKm(lerKm(d.km)) + '\n' +
      'REVISÃO: ' + (limpo(d.revisao) || SEM_REVISAO) + '\n' +
      'DIA: ' + diaPorExtenso(d.dia) + '\n\n' +
      'Pode confirmar?';
  }

  var api = {
    FRASE: FRASE,
    OUTRO: OUTRO,
    SEM_REVISAO: SEM_REVISAO,
    ERROS: ERROS,
    lerKm: lerKm,
    formatarKm: formatarKm,
    isoDoDia: isoDoDia,
    diaPorExtenso: diaPorExtenso,
    validar: validar,
    mensagem: mensagem
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.RevisaoForm = api;
})(this);
