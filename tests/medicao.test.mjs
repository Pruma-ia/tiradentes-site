// Provas P1–P4 e P8 do SPEC-2026-12-16-site-analytics (pruma-plataform).
// Rodar: node --test tests/medicao.test.mjs
// Monta o site numa cópia temporária: o teste nunca reescreve os .html do repositório.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const L = createRequire(import.meta.url)('../assets/js/medicao-logica.js');

const ID = 'G-3MFSBH556E';
const PAGINAS = ['index.html', 'servicos.html', 'revisoes.html', 'pecas.html', 'privacidade.html',
                 'blog/index.html', 'blog/qual-oleo-usar-na-moto/index.html', 'ponta-de-estoque/index.html'];

function montarCopia(trocarId) {
  const dir = mkdtempSync(join(tmpdir(), 'tm-medicao-'));
  for (const p of ['scripts', 'src', 'llms.txt']) cpSync(join(RAIZ, p), join(dir, p), { recursive: true });
  if (trocarId !== undefined) {
    const f = join(dir, 'scripts/montar.py');
    const antes = readFileSync(f, 'utf8');
    const depois = antes.replace(/^GA_ID = '[^']*'$/m, `GA_ID = '${trocarId}'`);
    assert.notEqual(depois, antes, 'montar.py sem a linha GA_ID');
    writeFileSync(f, depois);
  }
  execFileSync('python3', [join(dir, 'scripts/montar.py')], { stdio: 'pipe' });
  return dir;
}

function cabeca(html) {
  const fim = html.indexOf('</head>');
  assert.ok(fim > 0, 'página sem </head>');
  return html.slice(0, fim);
}

/* Para cada <a>, o data-local mais próximo (dele ou de um elemento que o contém). */
const VAZIOS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
function linksComLugar(html) {
  const semComentarioNemScript = html.replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
  const pilha = [];
  const links = [];
  for (const m of semComentarioNemScript.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*)>/g)) {
    const [, fecha, nomeCru, attrs] = m;
    const nome = nomeCru.toLowerCase();
    if (fecha) {
      const i = pilha.map((e) => e.nome).lastIndexOf(nome);
      if (i >= 0) pilha.length = i;
      continue;
    }
    const local = (attrs.match(/\bdata-local="([^"]*)"/) || [])[1];
    const herdado = local || [...pilha].reverse().find((e) => e.local)?.local;
    if (nome === 'a') {
      links.push({ href: (attrs.match(/\bhref="([^"]*)"/) || [])[1] || '', ehWhats: /\sdata-wa(\s|=|$)/.test(attrs),
                   ehAgendar: /\sdata-enviar(\s|=|$)/.test(attrs), local: herdado, tag: m[0] });
    }
    if (!VAZIOS.has(nome) && !attrs.trim().endsWith('/')) pilha.push({ nome, local });
  }
  return links;
}

test('toda página gerada tem a tag no head', () => {
  const dir = montarCopia();
  try {
    for (const p of PAGINAS) {
      const head = cabeca(readFileSync(join(dir, p), 'utf8'));
      assert.match(head, new RegExp(`googletagmanager\\.com/gtag/js\\?id=${ID}"`), `${p}: sem gtag.js`);
      assert.match(head, new RegExp(`gtag\\('config', '${ID}'\\)`), `${p}: sem config`);
      assert.match(head, /assets\/js\/medicao\.js"/, `${p}: sem medicao.js`);
      assert.match(head, /assets\/js\/medicao-logica\.js"/, `${p}: sem medicao-logica.js`);
    }
    // Página em subpasta acha o script pelo caminho certo.
    const post = readFileSync(join(dir, 'blog/qual-oleo-usar-na-moto/index.html'), 'utf8');
    assert.match(cabeca(post), /src="\.\.\/\.\.\/assets\/js\/medicao\.js"/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('ID vazio não gera tag', () => {
  const dir = montarCopia('');
  try {
    for (const p of PAGINAS) {
      const html = readFileSync(join(dir, p), 'utf8');
      assert.doesNotMatch(html, /googletagmanager/, `${p}: ainda tem a tag`);
      assert.doesNotMatch(html, /src="[^"]*medicao(-logica)?\.js"/, `${p}: ainda carrega o aviso`);
      assert.doesNotMatch(html, /\{\{MEDICAO\}\}/, `${p}: marcador sobrou`);
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('tag desliga Signals e anúncio antes do config', () => {
  const head = cabeca(readFileSync(join(RAIZ, 'index.html'), 'utf8'));
  const desliga = head.indexOf("gtag('set', { allow_google_signals: false, allow_ad_personalization_signals: false })");
  const config = head.indexOf(`gtag('config', '${ID}')`);
  assert.ok(desliga > 0, 'sem o set que desliga Signals e anúncio');
  assert.ok(desliga < config, 'o set precisa vir antes do config');
  // A recusa salva desliga a tag antes de ela carregar, com a mesma chave que medicao.js grava.
  assert.ok(head.indexOf(`localStorage.getItem('${L.CHAVE_ESCOLHA}') === '${L.RECUSOU}'`) > 0);
  assert.ok(head.indexOf(`window['ga-disable-${ID}'] = true`) < config);
});

test('classifica WhatsApp, mapa e Instagram', () => {
  assert.deepEqual(L.eventoDoClique('https://wa.me/5531983247256?text=oi', false, 'flutuante'),
    { nome: 'clique_whatsapp', parametros: { local: 'flutuante' } });
  // Link de WhatsApp que o JS ainda não montou: vale pela marca data-wa.
  assert.deepEqual(L.eventoDoClique('index.html#contato', true, 'topo'),
    { nome: 'clique_whatsapp', parametros: { local: 'topo' } });
  assert.deepEqual(L.eventoDoClique('https://www.google.com/maps/dir/?api=1&destination=Rua+Tiradentes', false, 'contato'),
    { nome: 'clique_mapa', parametros: { local: 'contato' } });
  assert.deepEqual(L.eventoDoClique('https://www.instagram.com/tiradentesmotopecas', false, 'galeria'),
    { nome: 'clique_instagram', parametros: { local: 'galeria' } });
  // Fora de lugar marcado, ou lugar desconhecido: "outro".
  assert.equal(L.eventoDoClique('https://wa.me/5531983247256', false, null).parametros.local, 'outro');
  assert.equal(L.eventoDoClique('https://wa.me/5531983247256', false, 'inventado').parametros.local, 'outro');
  // Link interno não é evento.
  assert.equal(L.eventoDoClique('servicos.html', false, 'topo'), null);
  assert.equal(L.eventoDoClique('#contato', false, 'topo'), null);
  // O texto da mensagem nunca sai: só o lugar.
  assert.deepEqual(Object.keys(L.eventoDoClique('https://wa.me/55?text=Jo%C3%A3o%2031999', false, 'ponta_pedido').parametros), ['local']);
});

test('todo link de WhatsApp gerado está dentro de um lugar marcado', () => {
  const vistos = new Set();
  for (const p of PAGINAS) {
    if (p === 'privacidade.html') continue;   // o contato do texto de privacidade conta como "outro", de propósito
    for (const a of linksComLugar(readFileSync(join(RAIZ, p), 'utf8'))) {
      const evento = L.eventoDoLink(a.href, a.ehWhats || a.ehAgendar);
      if (!evento) continue;
      assert.ok(a.local && L.LUGARES.includes(a.local), `${p}: link sem lugar marcado → ${a.tag}`);
      if (evento === 'clique_whatsapp') vistos.add(a.local);
    }
  }
  // Os dois lugares da Ponta de estoque nascem no HTML (pedido) e no JS (dúvida).
  assert.match(readFileSync(join(RAIZ, 'src/_secoes/ponta-de-estoque.html'), 'utf8'), /id="whats-reserva" data-local="ponta_pedido"/);
  assert.match(readFileSync(join(RAIZ, 'assets/js/ponta-de-estoque.js'), 'utf8'), /setAttribute\('data-local', 'ponta_duvida'\)/);
  vistos.add('ponta_pedido').add('ponta_duvida');
  const esperados = ['topo', 'menu_celular', 'flutuante', 'contato', 'rodape', 'chamada', 'revisao', 'blog', 'ponta_pedido', 'ponta_duvida'];
  assert.deepEqual(esperados.filter((l) => !vistos.has(l)), [], 'lugar de WhatsApp sem nenhum link');
});

test('recusa apaga os dois cookies do GA4 em todo domínio do site', () => {
  assert.deepEqual(L.cookiesDoAnalytics(ID), ['_ga', '_ga_3MFSBH556E']);
  assert.deepEqual(L.dominiosDoCookie('www.tiradentesmoto.com.br'),
    ['.www.tiradentesmoto.com.br', '.tiradentesmoto.com.br', '.com.br']);
});

// Prova P8 do SPEC-2026-12-23-site-form-revisao: o envio do formulário é um evento só, com o lugar.
test('envio do formulário de revisão vira formulario_revisao', () => {
  assert.deepEqual(L.eventoDoFormulario('home'), { nome: 'formulario_revisao', parametros: { local: 'home' } });
  assert.deepEqual(L.eventoDoFormulario('revisoes'), { nome: 'formulario_revisao', parametros: { local: 'revisoes' } });
  assert.deepEqual(L.eventoDoFormulario('qualquer'), { nome: 'formulario_revisao', parametros: { local: 'outro' } });
});
