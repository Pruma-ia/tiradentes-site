/* ============================================================================
   Medição — o aviso de cookies, a recusa e os cliques contados no Google Analytics.
   Só é carregado quando scripts/montar.py tem GA_ID (o ID chega em data-id).
   As regras (qual clique vira qual evento) ficam em medicao-logica.js, testadas em Node.

   Base: guia de cookies da ANPD (2022), p. 24 e 26 — medir visitas sem pedir licença antes
   vale para contagem agregada, sem anúncio e sem perfil, COM aviso e com como recusar.
   Os dois botões têm o mesmo peso de propósito: o guia (p. 33) desaconselha destacar só o aceite.
   ========================================================================== */
(function () {
  'use strict';

  var L = window.MedicaoLogica;
  var script = document.currentScript;
  var ID = script && script.getAttribute('data-id');
  if (!L || !ID) return;

  function lerEscolha() {
    try { return window.localStorage.getItem(L.CHAVE_ESCOLHA); } catch (e) { return null; }
  }
  function gravarEscolha(valor) {
    try { window.localStorage.setItem(L.CHAVE_ESCOLHA, valor); } catch (e) { /* aba anônima: vale só nesta visita */ }
  }
  function enviar() {
    if (typeof window.gtag === 'function') window.gtag.apply(null, arguments);
  }

  /* ── 1. Cliques ──────────────────────────────────────────────────────────
     Escuta no documento inteiro: pega também o link que o JS cria depois
     (agendar revisão, Ponta de estoque). Não segura a navegação: o GA4 manda
     por beacon, e o WhatsApp abre em outra aba.                             */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    var marca = a.closest('[data-local]');
    var ev = L.eventoDoClique(a.getAttribute('href'), a.hasAttribute('data-wa'),
                              marca && marca.getAttribute('data-local'));
    if (ev) enviar('event', ev.nome, ev.parametros);
  }, true);

  /* ── 2. Escolha ──────────────────────────────────────────────────────── */
  function apagarCookies() {
    L.cookiesDoAnalytics(ID).forEach(function (nome) {
      document.cookie = nome + '=; Max-Age=0; path=/';
      L.dominiosDoCookie(location.hostname).forEach(function (d) {
        document.cookie = nome + '=; Max-Age=0; path=/; domain=' + d;
      });
    });
  }

  function recusar() {
    gravarEscolha(L.RECUSOU);
    window['ga-disable-' + ID] = true;
    apagarCookies();
    depoisDaEscolha();
  }

  function aceitar() {
    var estavaDesligada = window['ga-disable-' + ID] === true;
    gravarEscolha(L.ACEITOU);
    window['ga-disable-' + ID] = false;
    // Quem religa pela página de privacidade passa a contar já nesta visita. Um 'config' repetido
    // não manda nada (UAT de 16/12/2026); o page_view explícito manda.
    if (estavaDesligada) enviar('event', 'page_view');
    depoisDaEscolha();
  }

  /* ── 3. Faixa do aviso ───────────────────────────────────────────────── */
  var faixa = null;

  function montarFaixa() {
    faixa = document.createElement('div');
    faixa.className = 'aviso-medicao';
    faixa.setAttribute('role', 'region');
    faixa.setAttribute('aria-label', 'Aviso de cookies');
    faixa.innerHTML =
      '<p class="aviso-medicao__texto">Usamos cookies para contar as visitas do site. ' +
      '<a href="/privacidade.html">Privacidade e cookies</a></p>' +
      '<div class="aviso-medicao__botoes">' +
      '<button type="button" class="aviso-medicao__botao" data-medicao="aceitar">Entendi</button>' +
      '<button type="button" class="aviso-medicao__botao" data-medicao="recusar">Não aceito</button>' +
      '</div>';
    document.body.appendChild(faixa);
    document.documentElement.classList.add('tem-aviso-medicao');
  }

  function depoisDaEscolha() {
    if (faixa) {
      faixa.remove();
      faixa = null;
      document.documentElement.classList.remove('tem-aviso-medicao');
    }
    mostrarEstado();
  }

  /* ── 4. Página de privacidade: mudar a escolha ───────────────────────── */
  function mostrarEstado() {
    var estado = document.querySelector('[data-medicao-estado]');
    if (!estado) return;
    var desligada = window['ga-disable-' + ID] === true;
    estado.textContent = desligada
      ? 'Neste navegador, a contagem de visitas está desligada.'
      : 'Neste navegador, a contagem de visitas está ligada.';
    var botoes = document.querySelector('[data-medicao-controle]');
    if (botoes) botoes.hidden = false;
  }

  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-medicao]') : null;
    if (!b) return;
    if (b.getAttribute('data-medicao') === 'recusar') recusar();
    else aceitar();
  });

  function iniciar() {
    mostrarEstado();
    var naPaginaDePrivacidade = !!document.querySelector('[data-medicao-controle]');
    if (!lerEscolha() && !naPaginaDePrivacidade) montarFaixa();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
