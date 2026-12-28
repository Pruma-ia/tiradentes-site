// Provas P10–P11 do SPEC-2026-12-17-site-videos (pruma-plataform).
// Rodar: node --test tests/revisoes-video.test.mjs
// Monta o site numa cópia temporária: o teste nunca reescreve os .html do repositório.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');

function revisoesMontada() {
  const dir = mkdtempSync(join(tmpdir(), 'tm-video-'));
  try {
    for (const p of ['scripts', 'src', 'llms.txt']) cpSync(join(RAIZ, p), join(dir, p), { recursive: true });
    execFileSync('python3', [join(dir, 'scripts/montar.py')], { stdio: 'pipe' });
    return readFileSync(join(dir, 'revisoes.html'), 'utf8');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function secao(html, id) {
  const ini = html.indexOf(`id="${id}"`);
  assert.ok(ini > 0, `página sem a seção #${id}`);
  return html.slice(ini, html.indexOf('</section>', ini));
}

const HTML = revisoesMontada();

test('vídeo da jornada fica entre o formulário e a escolha da moto', () => {
  const form = HTML.indexOf('id="form-revisao"');
  const video = HTML.indexOf('src="assets/video/jornada.mp4"');
  const escolha = HTML.indexOf('id="escolha"');
  assert.ok(form > 0, 'página Revisões sem o formulário');
  assert.ok(video > 0, 'página Revisões sem o vídeo da jornada');
  assert.ok(escolha > 0, 'página Revisões sem "Qual é a sua moto?"');
  assert.ok(form < video && video < escolha, 'ordem esperada: formulário, vídeo, "Qual é a sua moto?"');
});

test('vídeo tem capa e só toca no play, nunca com som sozinho', () => {
  const tag = HTML.slice(HTML.indexOf('<video src="assets/video/jornada.mp4"'));
  const video = tag.slice(0, tag.indexOf('>') + 1);
  assert.match(video, /poster="assets\/img\/jornada-poster\.jpg"/);
  assert.match(video, /\scontrols\s/);
  assert.match(video, /preload="none"/);
  assert.match(video, /playsinline/);
  assert.doesNotMatch(video, /autoplay/, 'o vídeo tem narração: não pode tocar sozinho');
});

test('"Qual é a sua moto?" sem cartão de moto e sem "a partir de"', () => {
  const escolha = secao(HTML, 'escolha');
  assert.match(escolha, /Qual é a sua moto\?/);
  assert.match(escolha, /id="busca-moto"/, 'falta o campo de busca');
  assert.doesNotMatch(escolha, /a partir de/i);
  assert.doesNotMatch(escolha, /R\$/);
  assert.doesNotMatch(escolha, /<img/, 'a seção ainda mostra foto de moto');
  assert.match(escolha, /<ul class="moto-grupos" hidden>/, 'a lista de modelos para a busca precisa ficar escondida');
  assert.match(HTML, /id="escolha" data-local="revisao" hidden>/, 'sem JS a busca não funciona: a seção nasce escondida');
});

test('a busca continua com todos os modelos e a janela com as 3 revisões de cada grupo', () => {
  const json = JSON.parse(readFileSync(join(RAIZ, 'src/_revisoes.json'), 'utf8'));
  const escolha = secao(HTML, 'escolha');
  for (const g of json.grupos) {
    assert.match(escolha, new RegExp(`data-grupo="${g.id}"`), `busca sem o grupo ${g.id}`);
    const painel = HTML.slice(HTML.indexOf(`id="grupo-${g.id}"`));
    const planos = painel.slice(0, painel.indexOf('class="rev-grupo"', 10)).match(/class="rev-plano[ "]/g) || [];
    assert.equal(planos.length, 3, `grupo ${g.id} sem as 3 revisões`);
  }
  assert.match(HTML, /id="rev-modal"/, 'falta a janela das revisões');
});
