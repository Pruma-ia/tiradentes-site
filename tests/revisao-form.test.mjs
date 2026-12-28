// Provas P1–P6 do SPEC-2026-12-23-site-form-revisao (pruma-plataform).
// Rodar: node --test tests/revisao-form.test.mjs
// Monta o site numa cópia temporária: o teste nunca reescreve os .html do repositório.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const F = createRequire(import.meta.url)('../assets/js/revisao-form-logica.js');

// "Hoje" fixo: quarta, 23/12/2026, meio-dia. Todo dia do teste sai daqui, nunca do relógio.
const AGORA = new Date(2026, 11, 23, 12, 0, 0);
const COMPLETO = {
  nome: 'João', modelo: 'CG 160 Fan', outro: '', ano: '2021', km: '32000',
  revisao: 'Intermediária', dia: '2026-12-26',
};

function montarCopia() {
  const dir = mkdtempSync(join(tmpdir(), 'tm-form-'));
  for (const p of ['scripts', 'src', 'llms.txt']) cpSync(join(RAIZ, p), join(dir, p), { recursive: true });
  execFileSync('python3', [join(dir, 'scripts/montar.py')], { stdio: 'pipe' });
  return dir;
}

function formulario(html) {
  const ini = html.indexOf('<form class="rform" id="form-revisao"');
  assert.ok(ini > 0, 'página sem o formulário de revisão');
  const fim = html.indexOf('</form>', ini);
  return html.slice(ini, fim);
}

test('home e revisões têm o formulário, sem preço', () => {
  const dir = montarCopia();
  try {
    for (const pagina of ['index.html', 'revisoes.html']) {
      const html = readFileSync(join(dir, pagina), 'utf8');
      const form = formulario(html);
      for (const campo of ['nome', 'modelo', 'ano', 'km', 'revisao', 'dia']) {
        assert.match(form, new RegExp(`name="${campo}"`), `${pagina}: falta o campo ${campo}`);
      }
      assert.doesNotMatch(form, /R\$/, `${pagina}: o formulário mostra preço`);
    }
    const rev = readFileSync(join(dir, 'revisoes.html'), 'utf8');
    assert.ok(rev.indexOf('id="form-revisao"') < rev.indexOf('id="escolha"'),
      'na página Revisões o formulário vem antes da lista de motos');
    const home = readFileSync(join(dir, 'index.html'), 'utf8');
    assert.ok(home.indexOf('id="revisao-chamada"') < home.indexOf('id="form-revisao"'),
      'na home o formulário vem logo depois do bloco de revisões');
    assert.match(home, /data-local-form="home"/);
    assert.match(rev, /data-local-form="revisoes"/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('lista de modelos vem do _revisoes.json', () => {
  const dados = JSON.parse(readFileSync(join(RAIZ, 'src/_revisoes.json'), 'utf8'));
  const dir = montarCopia();
  try {
    const form = formulario(readFileSync(join(dir, 'revisoes.html'), 'utf8'));
    const select = form.slice(form.indexOf('name="modelo"'), form.indexOf('</select>', form.indexOf('name="modelo"')));
    const opcoes = [...select.matchAll(/<option value="([^"]*)"/g)].map((m) => m[1]);
    for (const g of dados.grupos) {
      for (const m of g.modelos) {
        const esc = m.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
        assert.ok(opcoes.includes(esc), `falta o modelo ${m}`);
      }
    }
    assert.equal(opcoes.at(-1), F.OUTRO, 'a última opção é "Outro modelo"');
    assert.match(select, /<option value="outro">Outro modelo<\/option>/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('campos obrigatórios e revisão opcional', () => {
  assert.deepEqual(F.validar(COMPLETO, AGORA), {});
  for (const campo of ['nome', 'modelo', 'ano', 'km', 'dia']) {
    const erros = F.validar({ ...COMPLETO, [campo]: '  ' }, AGORA);
    assert.ok(erros[campo], `campo ${campo} vazio passou`);
    assert.deepEqual(Object.keys(erros), [campo]);
  }
  assert.equal(F.validar({ ...COMPLETO, modelo: F.OUTRO, outro: '' }, AGORA).outro,
    'Escreva o modelo da sua moto.');
  assert.deepEqual(F.validar({ ...COMPLETO, modelo: F.OUTRO, outro: 'Shineray 50' }, AGORA), {});
  assert.deepEqual(F.validar({ ...COMPLETO, revisao: '' }, AGORA), {}, 'tipo de revisão é opcional');
});

test('ano e km', () => {
  const ano = (a) => F.validar({ ...COMPLETO, ano: a }, AGORA).ano;
  assert.equal(ano('21'), 'Confira o ano da moto.');
  assert.equal(ano('1969'), 'Confira o ano da moto.');
  assert.equal(ano('2028'), 'Confira o ano da moto.');   // hoje + 2
  assert.equal(ano('1970'), undefined);
  assert.equal(ano('2027'), undefined);                  // o ano que vem
  const km = (k) => F.validar({ ...COMPLETO, km: k }, AGORA).km;
  assert.equal(F.lerKm('32.000'), 32000);
  assert.equal(F.lerKm('32000'), 32000);
  assert.equal(F.lerKm('0'), 0);
  for (const ruim of ['abc', '-1', '1.000.000', '32,5']) {
    assert.equal(km(ruim), 'Escreva só os números do km.', `km "${ruim}" passou`);
  }
  assert.equal(km('999.999'), undefined);
});

test('dia a partir de hoje e fora do domingo', () => {
  const dia = (d) => F.validar({ ...COMPLETO, dia: d }, AGORA).dia;
  assert.equal(dia('2026-12-22'), 'Escolha um dia a partir de hoje.');
  assert.equal(dia('2026-12-27'), 'A loja não abre no domingo. Escolha outro dia.');
  assert.equal(dia('2026-12-23'), undefined, 'hoje passa');
  assert.equal(dia('2026-12-24'), undefined);
});

test('mensagem no formato do Thales', () => {
  assert.equal(F.mensagem(COMPLETO),
    'Olá! Vim pelo site e quero agendar uma revisão.\n\n' +
    'NOME: João\n' +
    'MODELO: CG 160 Fan\n' +
    'ANO: 2021\n' +
    'KM TOTAL: 32.000\n' +
    'REVISÃO: Intermediária\n' +
    'DIA: sábado, 26/12\n\n' +
    'Pode confirmar?');
  assert.match(F.mensagem({ ...COMPLETO, revisao: '' }), /\nREVISÃO: Não sei, quero orientação\n/);
  assert.match(F.mensagem({ ...COMPLETO, modelo: F.OUTRO, outro: ' Shineray 50 ' }), /\nMODELO: Shineray 50\n/);
  assert.ok(F.mensagem(COMPLETO).startsWith(F.FRASE), 'a frase do começo é a que a Tina reconhece');
});
