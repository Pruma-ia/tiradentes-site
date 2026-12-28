/* ============================================================================
   Medição — as regras, sem tela.
   Separado de medicao.js para ser testado em Node (`node --test tests/medicao.test.mjs`):
   qual clique vira qual evento do Google Analytics, e de que lugar ele veio.
   No navegador vira `window.MedicaoLogica`; no Node, `module.exports`.
   Spec: pruma-plataform, .planning/workstreams/tiradentes/SPEC-2026-12-16-site-analytics.md
   ========================================================================== */
(function (raiz) {
  'use strict';

  // Lugares marcados no HTML com data-local="…". Fora desta lista o clique leva "outro":
  // marca nova sem entrar aqui não some, aparece como "outro" no relatório.
  var LUGARES = ['topo', 'menu_celular', 'flutuante', 'contato', 'rodape', 'chamada',
                 'revisao', 'blog', 'galeria', 'ponta_pedido', 'ponta_duvida'];

  // Guardado no navegador quando a pessoa escolhe na faixa do aviso.
  var CHAVE_ESCOLHA = 'tm-medicao';
  var RECUSOU = 'recusou';
  var ACEITOU = 'aceitou';

  /* Nome do evento para um link, ou null quando o clique não interessa.
     `ehWhats` cobre o link que ainda não ganhou o href do wa.me (o JS monta depois). */
  function eventoDoLink(href, ehWhats) {
    var h = String(href || '').toLowerCase();
    if (ehWhats || /^https?:\/\/(wa\.me|api\.whatsapp\.com)\//.test(h)) return 'clique_whatsapp';
    if (/^https?:\/\/(www\.)?google\.[a-z.]+\/maps/.test(h) || /^https?:\/\/maps\.google\./.test(h)) return 'clique_mapa';
    if (/^https?:\/\/(www\.)?instagram\.com\//.test(h)) return 'clique_instagram';
    return null;
  }

  function lugar(valor) {
    return LUGARES.indexOf(valor) === -1 ? 'outro' : valor;
  }

  /* O que a página manda ao Google para um clique: só o evento e o lugar. Nada da mensagem
     do WhatsApp (que pode ter nome e telefone do lojista) sai daqui. */
  function eventoDoClique(href, ehWhats, valorDoLugar) {
    var nome = eventoDoLink(href, ehWhats);
    if (!nome) return null;
    return { nome: nome, parametros: { local: lugar(valorDoLugar) } };
  }

  /* O envio do formulário de revisão (home ou página Revisões). Só o lugar: nome, moto, ano e km
     ficam na mensagem do WhatsApp e nunca vão ao Google. O botão não é link, então o mesmo toque
     não vira também clique_whatsapp. Spec: SPEC-2026-12-23-site-form-revisao. */
  var LOCAIS_DO_FORMULARIO = ['home', 'revisoes'];
  function eventoDoFormulario(local) {
    return { nome: 'formulario_revisao',
             parametros: { local: LOCAIS_DO_FORMULARIO.indexOf(local) === -1 ? 'outro' : local } };
  }

  /* Nomes dos cookies do GA4 para apagar quando a pessoa recusa. */
  function cookiesDoAnalytics(idMetrica) {
    return ['_ga', '_ga_' + String(idMetrica || '').replace(/^G-/, '')];
  }

  /* Domínios em que o cookie pode ter sido gravado: o host e cada domínio pai. */
  function dominiosDoCookie(host) {
    var partes = String(host || '').split('.');
    var lista = [];
    for (var i = 0; i < partes.length - 1; i++) lista.push('.' + partes.slice(i).join('.'));
    return lista;
  }

  var api = {
    LUGARES: LUGARES,
    CHAVE_ESCOLHA: CHAVE_ESCOLHA,
    RECUSOU: RECUSOU,
    ACEITOU: ACEITOU,
    eventoDoLink: eventoDoLink,
    lugar: lugar,
    eventoDoClique: eventoDoClique,
    eventoDoFormulario: eventoDoFormulario,
    cookiesDoAnalytics: cookiesDoAnalytics,
    dominiosDoCookie: dominiosDoCookie
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.MedicaoLogica = api;
})(this);
