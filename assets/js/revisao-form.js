/* ============================================================================
   Formulário de revisão — a tela. As regras estão em revisao-form-logica.js.
   Sem JavaScript o formulário fica escondido e aparece o link do WhatsApp da loja.
   Nada é guardado: o envio monta a mensagem, conta no GA4 (só o lugar) e abre o WhatsApp.
   ========================================================================== */
(function () {
  'use strict';

  // Mesmo número de CONFIG.whatsapp em main.js.
  var WHATSAPP = '5531983247256';
  var CAMPOS = ['nome', 'modelo', 'outro', 'ano', 'km', 'revisao', 'dia'];

  function iniciar() {
    var F = window.RevisaoForm;
    var form = document.getElementById('form-revisao');
    if (!F || !form) return;

    var secao = form.closest('[data-local-form]');
    var local = secao ? secao.getAttribute('data-local-form') : 'outro';
    var semJs = secao && secao.querySelector('[data-form-semjs]');
    if (semJs) semJs.hidden = true;
    form.hidden = false;

    function el(nome) { return form.elements[nome]; }
    function erroDe(nome) { return document.getElementById('rf-' + nome + '-erro'); }

    var outro = el('outro');
    el('modelo').addEventListener('change', function () {
      var ligado = el('modelo').value === F.OUTRO;
      outro.hidden = !ligado;
      if (ligado) outro.focus();
      else mostrarErro('outro', '');
    });

    var hoje = new Date();
    var limite = new Date(); limite.setDate(limite.getDate() + 60);
    el('dia').min = F.isoDoDia(hoje);
    el('dia').max = F.isoDoDia(limite);

    function mostrarErro(nome, texto) {
      var p = erroDe(nome);
      if (!p) return;
      p.textContent = texto || '';
      p.hidden = !texto;
      if (texto) el(nome).setAttribute('aria-invalid', 'true');
      else el(nome).removeAttribute('aria-invalid');
    }

    CAMPOS.forEach(function (nome) {
      var c = el(nome);
      c.addEventListener(c.tagName === 'SELECT' || c.type === 'date' ? 'change' : 'input',
        function () { mostrarErro(nome, ''); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var dados = {};
      CAMPOS.forEach(function (nome) { dados[nome] = el(nome).value; });

      var erros = F.validar(dados);
      var primeiro = null;
      CAMPOS.forEach(function (nome) {
        mostrarErro(nome, erros[nome]);
        if (erros[nome] && !primeiro) primeiro = el(nome);
      });
      if (primeiro) { primeiro.focus(); return; }

      // Conta o envio antes de sair da página. O GA4 manda por beacon; sem gtag (recusa,
      // bloqueador, GA fora do ar) o WhatsApp abre igual.
      var M = window.MedicaoLogica;
      if (M && typeof window.gtag === 'function') {
        var ev = M.eventoDoFormulario(local);
        window.gtag('event', ev.nome, ev.parametros);
      }

      var url = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(F.mensagem(dados));
      var aba = window.open(url, '_blank');
      if (aba) aba.opener = null;
      else window.location.href = url;   // bloqueador de janela: abre na mesma aba
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
