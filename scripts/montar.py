#!/usr/bin/env python3
"""
Monta as páginas do site a partir dos pedaços em src/.

  python3 scripts/montar.py

Por que existe: cabeçalho, rodapé e <head> ficam em UM lugar só. Sem isso,
trocar o telefone significaria editar cinco arquivos e esquecer um.

  src/_header.html      cabeçalho + menu mobile
  src/_footer.html      rodapé + botão flutuante
  src/_secoes/*.html    cada seção da página
  src/_revisoes.json    tabela de revisões do Thales (vira a página revisoes.html,
                        o resumo da home, o schema e o bloco do llms.txt)
  src/_blog/*.json      um arquivo por post (vira blog/<slug>/, o índice blog/,
                        a faixa da home, o schema, o sitemap e o bloco do llms.txt)
  PAGINAS (abaixo)      qual página tem quais seções

Rodar de novo é seguro: as páginas na raiz são sempre reescritas do zero.
"""
import html, json, pathlib, re, sys
from urllib.parse import quote

RAIZ = pathlib.Path(__file__).resolve().parent.parent
SRC  = RAIZ / 'src'
BASE = 'https://www.tiradentesmoto.com.br/'
# <lastmod> das páginas fixas no sitemap. Mudou texto, menu ou rodapé delas? Atualize.
# (Post usa a própria data, ou 'atualizado', do JSON.)
PAGINAS_ATUALIZADAS = '2026-12-23'

# ─────────────────────────────────────────────────────────────────────────
# Medição: o ID da métrica do Google Analytics 4 da LOJA (conta no Google da Tiradentes, criada
# pelo Thales em 16/12/2026). É o ÚNICO lugar do ID. Vazio = nenhuma página leva a tag nem o
# aviso de cookies. Por que mede sem pedir licença antes, e o que NÃO pode ser ligado sem mudar
# isso (Google Signals, Google Ads, pixel): COMO-USAR.md, "Medição".
GA_ID = 'G-3MFSBH556E'
# A mesma chave que assets/js/medicao-logica.js grava quando a pessoa escolhe na faixa.
CHAVE_ESCOLHA = 'tm-medicao'

# ─────────────────────────────────────────────────────────────────────────
# Menu: 4 itens, todos ÂNCORAS da home. A v2 voltou para página única porque
# a navegação entre cinco arquivos não era fluida (cada clique recarregava a
# página e perdia o lugar). O que é consulta longa — tabela de intervalos,
# original × alternativa, óleo — ficou em dois GUIAS, ligados a partir da seção
# correspondente: conteúdo de referência, que segura busca e IA sem pesar a home.
#
#   (âncora, rótulo, guia que acende este item)
# Exceção: Revisões é PÁGINA, não âncora — é o carro-chefe da loja e o catálogo
# (10 grupos de moto × 3 revisões) não cabe na home. Alvo terminado em .html
# vira link direto, e DESTAQUE pinta o item de vermelho no menu.
# Blog também é página: alvo terminado em / é a pasta blog/, e o item acende
# em qualquer página dentro dela (índice e posts).
MENU = [
    ('servicos',      'Serviços',  'servicos.html'),
    ('revisoes.html', 'Revisões',  'revisoes.html'),
    ('oficina',       'A oficina', None),
    ('pecas',         'Peças',     'pecas.html'),
    ('blog/',         'Blog',      'blog/'),
    ('contato',       'Contato',   None),
]
DESTAQUE = {'revisoes.html'}

PAGINAS = {
 'index.html': {
   'titulo': 'Tiradentes Moto Peças — oficina de moto e loja de peças em Contagem/MG',
   'desc': 'Oficina de moto e loja de peças no mesmo balcão, no Bairro Industrial, em '
           'Contagem/MG. Preço e prazo antes de encostar na moto. WhatsApp (31) 98324-7256.',
   'secoes': ['hero', 'fatos', 'faixa', 'chamada-revisoes', 'form-revisao', 'servicos', 'oficina', 'galeria', 'pecas',
              'porque', 'banda', 'blog-recentes', 'duvidas', 'contato', 'cta'],
   'schema': ['negocio', 'faq'],
 },
 'servicos.html': {
   'titulo': 'Guia de manutenção da moto — Tiradentes Moto Peças, Contagem/MG',
   'desc': 'O que entra numa revisão, a tabela de intervalos de manutenção, os sinais '
           'de que a moto pede oficina e o que perguntamos na entrada.',
   'h1': 'Guia de manutenção',
   'h1sub': 'O que entra numa revisão, quando trocar cada item e os sinais de que a moto pede oficina.',
   'secoes': ['revisao', 'intervalos', 'sinais', 'na-entrada', 'cta'],
   'schema': [],
 },
 'revisoes.html': {
   'titulo': 'Revisão de moto com preço por modelo — Tiradentes Moto Peças, Contagem/MG',
   'desc': 'Revisão Preventiva, Intermediária e Premium Tiradentes, com o preço da mão de obra '
           'para cada moto: CG, Bros, Fazer, Twister, XRE, Lander, Ninja, MT-03, PCX e mais. '
           'Escolha no site e agende pelo WhatsApp.',
   'h1': 'Revisão Tiradentes',
   'h1sub': 'Escolha a sua moto e veja o que entra em cada revisão, com o preço da mão de obra. '
            'Agendamento direto no WhatsApp.',
   'secoes': ['form-revisao', 'catalogo-revisoes', 'revisao-como', 'cta'],
   'schema': ['negocio', 'revisoes'],
 },
 'pecas.html': {
   'titulo': 'Guia de peças de moto: original, alternativa e óleo — Tiradentes Moto Peças',
   'desc': 'Diferença entre peça genuína, original e alternativa, qual óleo usar na sua moto '
           'e o que ter em mãos para comprar a peça certa no balcão.',
   'h1': 'Guia de peças',
   'h1sub': 'Genuína, original ou alternativa, qual óleo usar e como comprar a peça certa de primeira.',
   'secoes': ['original-alternativa', 'oleo', 'como-comprar', 'cta'],
   'schema': [],
 },
 'privacidade.html': {
   'titulo': 'Privacidade e cookies — Tiradentes Moto Peças',
   'desc': 'O que o site da Tiradentes Moto Peças mede, para quê, por quanto tempo e como recusar.',
   'h1': 'Privacidade e cookies',
   'h1sub': 'O que este site mede, para quê, e como recusar.',
   'secoes': ['privacidade'],
   'schema': [],
 },
}
# ─────────────────────────────────────────────────────────────────────────


def ler(p):
    return (SRC / p).read_text()


def ancora(atual, id_):
    """Na home, o link só rola a página; nos guias, volta para a home já na seção."""
    if id_.endswith(('.html', '/')):
        return id_
    return f'#{id_}' if atual == 'index.html' else f'index.html#{id_}'


def acende(guia, atual):
    if guia and guia.endswith('/'):
        return atual.startswith(guia)
    return guia == atual


def menu_html(atual, mobile=False):
    linhas = []
    for id_, rotulo, guia in MENU:
        href = ancora(atual, id_)
        ativo = ' is-active' if acende(guia, atual) else ''
        aria = ' aria-current="page"' if guia and atual in (guia, f'{guia}index.html') else ''
        if mobile:
            dest = ' mobile-nav__link--destaque' if id_ in DESTAQUE else ''
            linhas.append(f'  <a class="mobile-nav__link{dest}{ativo}" href="{href}"{aria}>{rotulo}</a>')
        else:
            dest = ' nav__link--destaque' if id_ in DESTAQUE else ''
            linhas.append(f'      <a class="nav__link{dest}{ativo}" href="{href}"{aria}>{rotulo}</a>')
    return '\n'.join(linhas)


def cabecalho(atual):
    h = ler('_header.html')
    h = re.sub(r'(<nav class="nav"[^>]*>\n).*?(\n    </nav>)',
               lambda m: m.group(1) + menu_html(atual) + m.group(2), h, flags=re.S)
    h = re.sub(r'(<nav class="mobile-nav"[^>]*>\n).*?(\n  <a class="btn btn--primary)',
               lambda m: m.group(1) + menu_html(atual, mobile=True) + m.group(2), h, flags=re.S)
    return h


def rodape(atual):
    r = ler('_footer.html')
    itens = [f'          <li><a href="{ancora(atual, i)}">{r}</a></li>' for i, r, _ in MENU]
    itens += ['          <li><a href="servicos.html">Guia de manutenção</a></li>',
              '          <li><a href="pecas.html">Guia de peças</a></li>']
    if atual == 'index.html':   # só no fim da home, discreto: o lojista chega pelo link do grupo
        itens.append(f'          <li><a href="{PONTA["arquivo"].removesuffix("index.html")}">Ponta de estoque para lojistas</a></li>')
    itens = '\n'.join(itens)
    r = re.sub(r'(<h4>Navegação</h4>\n\s*<ul class="footer__links">\n).*?(\n\s*</ul>)',
               lambda m: m.group(1) + itens + m.group(2), r, flags=re.S)
    return r


def schemas(quais, extra=()):
    dados = json.loads((SRC / '_schema-negocio.json').read_text())
    out = [json.dumps(b, ensure_ascii=False, indent=2) for b in extra]
    if 'negocio' in quais:
        out.append(json.dumps(dados, ensure_ascii=False, indent=2))
    if 'faq' in quais:
        out.append(json.dumps(json.loads((SRC / '_schema-faq.json').read_text()),
                              ensure_ascii=False, indent=2))
    if 'revisoes' in quais:
        out.append(json.dumps(schema_revisoes(), ensure_ascii=False, indent=2))
    return '\n'.join(f'<script type="application/ld+json">\n{b}\n</script>' for b in out)


# ─────────────────────────────────────────────────────────────────────────
# Revisões. Tudo sai de src/_revisoes.json: a página, o resumo "a partir de"
# da home, o schema de ofertas e o bloco do llms.txt. Preço mudou? Edita o JSON
# e roda de novo — os quatro lugares andam juntos, nenhum fica para trás.
# ─────────────────────────────────────────────────────────────────────────
CHECK = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" '
         'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 13 4 4L19 7"/></svg>')
RASTRO = '<span class="rastro" aria-hidden="true"><span></span><span></span><span></span></span>'
WA_ICONE = ('<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4c-.3-.2-1.7-.9-2-1-.3-.1-.5-.2-.7.1-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-1.7-.9-2.9-1.6-4-3.5-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.6s-.7-1.6-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.5c.2.2 2.4 3.7 5.9 5.2 2.2.9 3 1 4.1.8.7-.1 2.1-.8 2.4-1.7.3-.9.3-1.6.2-1.7-.1-.2-.3-.3-.6-.4Z"/>'
            '<path d="M12 2A10 10 0 0 0 3.5 17.2L2 22l4.9-1.5A10 10 0 1 0 12 2Zm0 18.1c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3 .9.9-2.9-.2-.3A8.1 8.1 0 1 1 12 20.1Z"/></svg>')


def revisoes():
    return json.loads((SRC / '_revisoes.json').read_text())


def reais(v, centavos=True):
    inteiro = f'{v:,}'.replace(',', '.')
    return f'R$ {inteiro},00' if centavos else f'R$ {inteiro}'


def msg_revisao(nivel, preco, moto):
    # O JS troca "moto" pelo modelo que o cliente escolheu. Sem JS, vai a lista
    # do grupo — o balcão sabe qual tabela é, e o cliente completa o modelo.
    return ('Olá! Vim pelo site e quero agendar uma revisão.\n'
            f'• Revisão: {nivel}\n'
            f'• Moto: {moto}\n'
            f'• Mão de obra: {reais(preco)}\n'
            'Qual o melhor dia para levar?')


def niveis_resumo():
    """Os três níveis com o menor preço de cada um — usado na chamada da home."""
    d = revisoes()
    linhas = []
    for n in d['niveis']:
        minimo = min(g[n['id']]['preco'] for g in d['grupos'])
        premium = n['id'] == 'premium'
        selo = '<span class="rev-nivel__selo">A mais completa</span>' if premium else ''
        linhas.append(
            f'        <li class="rev-nivel{" rev-nivel--premium" if premium else ""}">\n'
            f'          <span class="rev-nivel__txt"><strong>{n["nome"]}</strong>{selo}'
            f'<span>{n["resumo"]}</span></span>\n'
            f'          <span class="rev-nivel__preco"><small>a partir de</small>{reais(minimo, False)}</span>\n'
            f'        </li>')
    return '\n'.join(linhas)


def catalogo_revisoes():
    d = revisoes()
    niveis = d['niveis']

    # ── passo 1: escolher a moto ──
    cards = []
    for g in d['grupos']:
        minimo = g['preventiva']['preco']
        if g.get('foto'):
            foto = (f'<span class="moto-grupo__foto"><img src="assets/img/{g["foto"]}" alt="{html.escape(g["foto_alt"])}" '
                    f'loading="lazy" width="400" height="300"></span>')
        else:
            # sem foto real do modelo ainda: arte da marca no lugar, nunca foto de outra moto
            foto = (f'<span class="moto-grupo__foto moto-grupo__foto--arte" aria-hidden="true">{RASTRO}'
                    f'<b>{html.escape(g["modelos"][0])}</b></span>')
        cards.append(
            f'      <a class="moto-grupo" href="#grupo-{g["id"]}" data-grupo="{g["id"]}" '
            f'data-modelos="{html.escape("|".join(g["modelos"]))}">\n'
            f'        {foto}\n'
            f'        <span class="moto-grupo__txt">\n'
            f'          <strong class="moto-grupo__titulo">{html.escape(g["titulo"])}</strong>\n'
            f'          <span class="moto-grupo__modelos">{" · ".join(html.escape(m) for m in g["modelos"])}</span>\n'
            f'          <span class="moto-grupo__preco">a partir de <b>{reais(minimo, False)}</b></span>\n'
            f'        </span>\n'
            f'      </a>')

    # ── passo 2: as três revisões de cada grupo ──
    paineis = []
    for g in d['grupos']:
        moto = ' / '.join(g['modelos'])
        planos = []
        for i, n in enumerate(niveis):
            p = g[n['id']]
            premium = n['id'] == 'premium'
            base = (f'          <p class="rev-plano__base">Tudo da {niveis[i-1]["curto"]}, e mais:</p>\n'
                    if i else '          <p class="rev-plano__base">O que é feito:</p>\n')
            itens = '\n'.join(f'            <li>{CHECK}<span>{html.escape(t)}</span></li>' for t in p['itens'])
            planos.append(
                f'      <article class="rev-plano{" rev-plano--premium" if premium else ""}" data-nivel="{n["id"]}" '
                f'data-curto="{html.escape(n["curto"])}" data-resumo="{html.escape(n["resumo"])}" data-valor="{reais(p["preco"])}">\n'
                f'        <span class="rev-plano__foto"><img src="assets/img/{n["foto"]}" alt="{html.escape(n["foto_alt"])}" '
                f'loading="lazy" width="400" height="220"></span>\n'
                f'        <div class="rev-plano__corpo">\n'
                + ('          <span class="rev-plano__selo">A mais completa</span>\n' if premium else '') +
                f'          <h4 class="rev-plano__nome">{n["nome"]}</h4>\n'
                f'          <p class="rev-plano__preco">{reais(p["preco"], False)}<small>,00</small></p>\n'
                f'          <p class="rev-plano__mo">mão de obra · peças à parte</p>\n'
                f'          <a class="btn btn--primary btn--block" data-wa data-revisao="{n["nome"]}" '
                f'data-preco="{reais(p["preco"])}" data-wa-msg="{html.escape(msg_revisao(n["curto"], p["preco"], moto))}" '
                f'href="index.html#contato">{WA_ICONE} Agendar esta revisão</a>\n'
                f'{base}'
                f'          <ul class="rev-plano__itens">\n{itens}\n          </ul>\n'
                f'        </div>\n'
                f'      </article>')
        paineis.append(
            f'    <div class="rev-grupo" id="grupo-{g["id"]}" data-grupo="{g["id"]}">\n'
            f'      <div class="rev-grupo__topo">\n'
            f'        <div>\n'
            f'          <h3 class="rev-grupo__titulo">Revisões para <span data-moto-escolhida>{html.escape(g["titulo"])}</span></h3>\n'
            f'          <p class="rev-grupo__modelos">{" · ".join(html.escape(m) for m in g["modelos"])}</p>\n'
            f'        </div>\n'
            f'        <a class="rev-grupo__trocar" href="#escolha">Trocar a moto</a>\n'
            f'      </div>\n'
            f'      <div class="rev-planos">\n' + '\n'.join(planos) + '\n      </div>\n'
            f'    </div>')

    nao_achou = 'Olá! Vim pelo site e quero agendar uma revisão. Minha moto é: '
    return f"""<!-- ══════════════════════════ CATÁLOGO DE REVISÕES ══════════════════════════
     GERADO por scripts/montar.py a partir de src/_revisoes.json — não editar no
     revisoes.html. Sem JS, todos os grupos aparecem um embaixo do outro e cada
     cartão de moto é âncora para o seu grupo; com JS vira escolha em dois passos. -->
<section class="section section--muted" id="escolha" data-local="revisao">
  <div class="wrap">
    <div class="section-head">
      {RASTRO}
      <p class="passo" style="margin-top:1.25rem;">Revisão por modelo</p>
      <h2>Qual é a sua moto?</h2>
      <p class="lead">Digite o modelo ou toque no grupo dela: abre a revisão da sua moto, com o preço,
        o que entra em cada nível e a data para agendar.</p>
    </div>

    <div class="moto-busca" data-busca hidden>
      <label class="sr-only" for="busca-moto">Modelo da sua moto</label>
      <div class="moto-busca__campo">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <input id="busca-moto" type="search" placeholder="Ex.: CG 160, Bros, PCX, MT-03" autocomplete="off" enterkeyhint="search">
      </div>
      <div class="moto-busca__resultados" id="busca-resultados" aria-live="polite"></div>
    </div>

    <div class="moto-grupos">
{chr(10).join(cards)}
    </div>

    <p class="nota">Não achou a sua moto na lista?
      <a class="link-inline" data-wa data-wa-msg="{html.escape(nao_achou)}" href="index.html#contato">Manda o modelo no WhatsApp</a>
      que a gente diz qual revisão serve.</p>
  </div>
</section>

<!-- Com JS esta seção some e a escolha acontece na janela (#rev-modal), que lê
     os dados daqui mesmo. Sem JS, é a tabela completa, grupo por grupo. -->
<section class="section section--dark textura" id="revisoes" data-local="revisao">
  <div class="wrap">
    <div class="section-head">
      {RASTRO}
      <h2 style="margin-top:1.25rem;">As revisões de cada moto</h2>
      <p class="lead">Cada nível inclui tudo do anterior. O valor é da <strong>mão de obra</strong>;
        as peças que precisarem de troca são cobradas à parte.</p>
    </div>

{chr(10).join(paineis)}
  </div>
</section>

<dialog class="rev-modal" id="rev-modal" aria-labelledby="rev-modal-titulo" data-local="revisao">
  <div class="rev-modal__caixa">
    <header class="rev-modal__topo">
      <div>
        <p class="passo">Agendar revisão</p>
        <h2 class="rev-modal__titulo" id="rev-modal-titulo"></h2>
      </div>
      <button class="rev-modal__fechar" type="button" aria-label="Fechar">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
    </header>

    <div class="rev-modal__corpo">
      <div class="rev-modal__escolha">
        <fieldset class="rev-opcoes">
          <legend class="rev-modal__rotulo">1. Escolha a revisão</legend>
          <div class="rev-opcoes__lista" data-opcoes></div>
        </fieldset>

        <div class="rev-campos">
          <p class="rev-modal__rotulo">2. Sua moto e a data</p>
          <div class="rev-campos__linha">
            <div class="rev-campo">
              <label for="rev-modelo">Modelo</label>
              <select id="rev-modelo" data-modelo></select>
              <input id="rev-outro" type="text" data-outro hidden placeholder="Qual é o modelo?" autocomplete="off"
                     aria-label="Modelo da moto, se não estiver na lista">
              <small class="rev-campo__nota" data-outro-nota hidden>Fora da lista o preço pode mudar; a loja confirma.</small>
            </div>
            <div class="rev-campo">
              <label for="rev-data">Data da revisão</label>
              <input id="rev-data" type="date" data-data>
              <small class="rev-campo__nota">Pode mudar conforme a disponibilidade da loja.</small>
            </div>
          </div>
          <p class="rev-campos__erro" data-erro role="alert"></p>
          <p class="rev-campos__aviso">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
            <span>Tempo médio na oficina: <strong>1 dia</strong> na Preventiva, <strong>2</strong> na Intermediária e <strong>2 a 3</strong> na Premium. Seg a sex 8h–18h · sáb 8h–13h.</span>
          </p>
        </div>
      </div>

      <div class="rev-inclui">
        <p class="rev-modal__rotulo" data-inclui-titulo></p>
        <p class="rev-plano__base" data-inclui-base></p>
        <ul class="rev-plano__itens" data-inclui-itens></ul>
      </div>
    </div>

    <footer class="rev-modal__rodape">
      <div class="rev-modal__resumo">
        <span data-resumo-nome></span>
        <strong data-resumo-valor></strong>
        <small>mão de obra · peças à parte</small>
      </div>
      <a class="btn btn--primary btn--lg" data-enviar href="index.html#contato" target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4"/></svg>
        Agendar revisão
      </a>
    </footer>
  </div>
</dialog>
"""


# O WhatsApp da loja no link que funciona sem JavaScript (o JS usa CONFIG em assets/js/main.js).
WHATSAPP = '5531983247256'
# Onde o formulário está: vira o `local` do evento formulario_revisao no GA4.
LOCAL_DO_FORM = {'index.html': 'home', 'revisoes.html': 'revisoes'}


def form_revisao():
    """Formulário de revisão visível na home e no topo da página Revisões (pedido da loja, 23/12/2026).
    Só monta a mensagem e abre o WhatsApp: nada é guardado. Sem preço de propósito — o preço está nos
    cartões da página Revisões. Regras e texto da mensagem: assets/js/revisao-form-logica.js.
    Spec: pruma-plataform, SPEC-2026-12-23-site-form-revisao.md"""
    d = revisoes()
    grupos = []
    for g in d['grupos']:
        opcoes = ''.join(f'<option value="{html.escape(m)}">{html.escape(m)}</option>' for m in g['modelos'])
        grupos.append(f'          <optgroup label="{html.escape(g["titulo"])}">{opcoes}</optgroup>')
    niveis = ''.join(f'<option value="{html.escape(n["curto"])}">{html.escape(n["curto"])}</option>'
                     for n in d['niveis'])
    sem_js = 'https://wa.me/' + WHATSAPP + '?text=' + quote(
        'Olá! Vim pelo site da Tiradentes Moto Peças e gostaria de um orçamento.')

    def campo(id_, rotulo, controle, extra=''):
        return (f'      <div class="rform__campo rform__campo--{id_}">\n'
                f'        <label for="rf-{id_}">{rotulo}</label>\n'
                f'        {controle}\n{extra}'
                f'        <p class="rform__erro" id="rf-{id_}-erro" role="alert" hidden></p>\n'
                f'      </div>')

    def entrada(id_, attrs):
        return f'<input id="rf-{id_}" name="{id_}" {attrs} aria-describedby="rf-{id_}-erro">'

    campos = '\n'.join([
        campo('nome', 'Seu nome', entrada('nome', 'autocomplete="name" maxlength="60" enterkeyhint="next"')),
        campo('modelo', 'Modelo da moto',
              '<select id="rf-modelo" name="modelo" aria-describedby="rf-modelo-erro rf-outro-erro">\n'
              '          <option value="">Escolha o modelo</option>\n' + '\n'.join(grupos) +
              '\n          <option value="outro">Outro modelo</option>\n        </select>',
              '        <input id="rf-outro" name="outro" hidden maxlength="60" placeholder="Qual é o modelo?" autocomplete="off"\n'
              '               aria-label="Modelo da moto, se não estiver na lista" aria-describedby="rf-outro-erro">\n'
              '        <p class="rform__erro" id="rf-outro-erro" role="alert" hidden></p>\n'),
        campo('ano', 'Ano', entrada('ano', 'inputmode="numeric" maxlength="4" placeholder="Ex.: 2021" autocomplete="off"')),
        campo('km', 'KM total', entrada('km', 'inputmode="numeric" maxlength="9" placeholder="Ex.: 32.000" autocomplete="off"')),
        campo('revisao', 'Revisão <small>(opcional)</small>',
              '<select id="rf-revisao" name="revisao" aria-describedby="rf-revisao-erro">'
              f'<option value="">Não sei, quero orientação</option>{niveis}</select>'),
        campo('dia', 'Dia para levar a moto', entrada('dia', 'type="date"')),
    ])

    return f"""<!-- ══════════════════════════ FORMULÁRIO DE REVISÃO ══════════════════════════
     GERADO por scripts/montar.py (form_revisao). Com JS, o formulário aparece e o link some;
     sem JS, fica só o link do WhatsApp. O comportamento está em assets/js/revisao-form.js. -->
<section class="section rform-secao" id="agendar" data-local-form="{{{{FORM_LOCAL}}}}">
  <div class="wrap rform-grid">
    <div class="section-head">
      {RASTRO}
      <p class="passo" style="margin-top:1.25rem;">Agendar revisão</p>
      <h2>Mande os dados da sua moto. <em>A loja confirma pelo WhatsApp.</em></h2>
      <p class="lead">Preencha e toque em enviar: o WhatsApp abre com a mensagem pronta.
        A loja confirma o dia e passa o orçamento.</p>
    </div>
    <form class="rform" id="form-revisao" novalidate hidden>
      <div class="rform__campos">
{campos}
      </div>
      <p class="rform__nota">Nada fica guardado no site: os dados vão só na mensagem do WhatsApp.</p>
      <button type="submit" class="btn btn--primary btn--lg btn--block">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3a.5.5 0 0 0 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3Z"/></svg>
        Enviar pelo WhatsApp
      </button>
    </form>
    <p class="rform-semjs" data-form-semjs data-local="revisao">
      <a class="btn btn--primary btn--lg" href="{html.escape(sem_js)}" target="_blank" rel="noopener">Agendar pelo WhatsApp</a>
    </p>
  </div>
</section>
<script src="assets/js/revisao-form-logica.js" defer></script>
<script src="assets/js/revisao-form.js" defer></script>
"""


def schema_revisoes():
    d = revisoes()
    ofertas = []
    for g in d['grupos']:
        for n in d['niveis']:
            p = g[n['id']]
            ofertas.append({
                '@type': 'Offer',
                'name': f'{n["nome"]} — {", ".join(g["modelos"])}',
                'price': f'{p["preco"]:.2f}',
                'priceCurrency': 'BRL',
                'description': 'Preço da mão de obra; peças cobradas à parte.',
                'itemOffered': {'@type': 'Service', 'name': n['nome']},
            })
    return {
        '@context': 'https://schema.org',
        '@type': 'OfferCatalog',
        'name': 'Revisões de moto — Tiradentes Moto Peças',
        'url': BASE + 'revisoes.html',
        'itemListElement': ofertas,
    }


def llms_revisoes():
    d = revisoes()
    linhas = ['Tabela de revisões publicada em https://www.tiradentesmoto.com.br/revisoes.html.',
              'Valores de **mão de obra**; as peças são cobradas à parte. Cada nível inclui tudo do anterior:',
              '']
    for n in d['niveis']:
        linhas.append(f'- **{n["nome"]}:** {n["resumo"]}')
    linhas.append('')
    linhas.append('| Motos | ' + ' | '.join(n['curto'] for n in d['niveis']) + ' |')
    linhas.append('|---|' + '---|' * len(d['niveis']))
    for g in d['grupos']:
        linhas.append(f'| {", ".join(g["modelos"])} | '
                      + ' | '.join(reais(g[n["id"]]["preco"]) for n in d['niveis']) + ' |')
    linhas.append('')
    return '\n'.join(linhas)


# ─────────────────────────────────────────────────────────────────────────
# Blog. Um post = um arquivo em src/_blog/<slug>.json. Daqui saem a página do
# post (blog/<slug>/index.html, URL limpa), o índice (blog/), a faixa da home,
# o schema BlogPosting/FAQPage, o sitemap e o bloco do llms.txt. O formato é
# dado, não HTML, para a tela de gestão do painel poder escrever nele depois.
# Diagramas desenhados à mão ficam em src/_blog/_diagramas/<nome>.html.
# ─────────────────────────────────────────────────────────────────────────
BLOG = SRC / '_blog'
MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho',
         'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
SETA = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" '
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>')


def posts():
    """Todos os posts, do mais novo para o mais antigo."""
    lista = [json.loads(p.read_text()) for p in sorted(BLOG.glob('*.json'))]
    return sorted(lista, key=lambda p: p['data'], reverse=True)


def data_br(iso):
    a, m, d = iso.split('-')
    return f'{int(d)} de {MESES[int(m) - 1]} de {a}'


def sem_tags(s):
    return re.sub(r'<[^>]+>', '', s)


def texto_corrido(post):
    partes = [post['resposta']]
    for b in post['corpo']:
        partes += [b.get('texto', ''), b.get('html', ''), b.get('nota', ''), *b.get('itens', [])]
    partes += [f['p'] + ' ' + f['r'] for f in post.get('faq', [])]
    return sem_tags(' '.join(partes))


def sem_quebra(s):
    """Código de viscosidade (10W-30) não quebra no hífen."""
    return re.sub(r'\b(\d+W-\d+)\b', r'<span class="sem-quebra">\1</span>', s)


def minutos(post):
    return max(1, round(len(texto_corrido(post).split()) / 200))


def autores(post):
    return ' e '.join(post['autores'])


def url_post(post):
    return f'blog/{post["slug"]}/'


def bloco(b):
    t = b['tipo']
    if t == 'h2':
        return f'<h2 id="{b["id"]}">{html.escape(b["texto"])}</h2>'
    if t == 'p':
        return f'<p>{b["html"]}</p>'
    if t == 'lista':
        return '<ul class="post__lista">\n' + '\n'.join(f'  <li>{i}</li>' for i in b['itens']) + '\n</ul>'
    if t == 'destaque':
        return (f'<aside class="post__destaque">\n  <p class="post__destaque-titulo">{html.escape(b["titulo"])}</p>\n'
                f'  <p>{b["html"]}</p>\n</aside>')
    if t == 'tabela':
        cab = ''.join(f'<th scope="col">{html.escape(c)}</th>' for c in b['colunas'])
        linhas = '\n'.join(
            f'      <tr><th scope="row">{html.escape(l[0])}</th>'
            + ''.join(f'<td data-rotulo="{html.escape(r)}"><span>{sem_quebra(html.escape(c))}</span></td>' for r, c in zip(b['colunas'][1:], l[1:]))
            + '</tr>' for l in b['linhas'])
        nota = f'\n<p class="nota">{b["nota"]}</p>' if b.get('nota') else ''
        return (f'<div class="tabela-wrap tabela-wrap--post">\n  <table class="tabela tabela--post">\n'
                f'    <caption class="sr-only">{html.escape(b["legenda"])}</caption>\n'
                f'    <thead><tr>{cab}</tr></thead>\n    <tbody>\n{linhas}\n    </tbody>\n  </table>\n</div>{nota}')
    if t == 'foto':
        return (f'<figure class="post__foto">\n  <img src="assets/img/{b["foto"]}" alt="{html.escape(b["alt"])}" '
                f'width="{b["w"]}" height="{b["h"]}" loading="lazy">\n'
                f'  <figcaption>{html.escape(b["legenda"])}</figcaption>\n</figure>')
    if t == 'diagrama':
        return (BLOG / '_diagramas' / f'{b["nome"]}.html').read_text().strip()
    if t == 'citacao':
        return (f'<figure class="post__citacao">\n  <blockquote><p>{b["html"]}</p></blockquote>\n'
                f'  <figcaption><strong>{html.escape(b["autor"])}</strong>, {html.escape(b["papel"])}</figcaption>\n</figure>')
    if t == 'chamada':
        return (f'<div class="post__chamada" data-local="blog">\n  <p>{b["html"]}</p>\n'
                f'  <a class="btn btn--outline" data-wa data-wa-msg="{html.escape(b["wa_msg"])}" '
                f'href="index.html#contato">{WA_ICONE} {html.escape(b["rotulo"])}</a>\n</div>')
    raise ValueError(f'bloco de tipo desconhecido no post: {t}')


def atualizado(p):
    if p.get('atualizado', p['data']) == p['data']:
        return ''
    return (f'\n      <span aria-hidden="true">·</span> atualizado em '
            f'<time datetime="{p["atualizado"]}">{data_br(p["atualizado"])}</time>')


def cartao_post(p, nivel='h3'):
    return (f'      <a class="frente post-card" href="{url_post(p)}">\n'
            f'        <img src="assets/img/{p["capa"]}" alt="{html.escape(p["capa_alt"])}" '
            f'width="{p["capa_w"]}" height="{p["capa_h"]}" loading="lazy">\n'
            f'        <span class="frente__txt">\n'
            f'          <span class="passo">{html.escape(p["categoria"])}</span>\n'
            f'          <{nivel}>{html.escape(p["titulo"])}</{nivel}>\n'
            f'          <p>{html.escape(p["resumo"])}</p>\n'
            f'          <span class="post-card__meta">{data_br(p["data"])} · {minutos(p)} min de leitura</span>\n'
            f'          <span class="frente__link">Ler o post</span>\n'
            f'        </span>\n'
            f'      </a>')


def pagina_post(p, todos):
    corpo = '\n\n'.join(bloco(b) for b in p['corpo'])
    indice = [(b['id'], b['texto']) for b in p['corpo'] if b['tipo'] == 'h2']
    faq = ''
    if p.get('faq'):
        indice.append(('perguntas', 'Perguntas frequentes'))
        itens = '\n'.join(f'    <div class="faq__item">\n      <h3 class="faq__q">{html.escape(f["p"])}</h3>\n'
                          f'      <p class="faq__a">{html.escape(f["r"])}</p>\n    </div>' for f in p['faq'])
        faq = (f'\n\n<section class="post__faq" id="perguntas">\n  <h2>Perguntas frequentes</h2>\n'
               f'  <div class="faq faq--uma">\n{itens}\n  </div>\n</section>')
    autoria = ''
    if p.get('sobre_autores'):
        autoria = (f'\n\n<aside class="post__autores">\n  <p class="passo">Quem escreve</p>\n'
                   f'  <p>{html.escape(p["sobre_autores"])}</p>\n</aside>')
    indice.append(('fontes', 'Fontes'))
    fontes = '\n'.join(
        f'    <li><a href="{f["url"]}" target="_blank" rel="noopener">{html.escape(f["nome"])}</a></li>' if f.get('url')
        else f'    <li>{html.escape(f["nome"])}</li>' for f in p['fontes'])
    toc = '\n'.join(f'        <li><a href="#{i}">{html.escape(t)}</a></li>' for i, t in indice)
    outros = [o for o in todos if o['slug'] != p['slug']][:3]
    leia = ''
    if outros:
        leia = (f'\n<section class="section section--muted">\n  <div class="wrap">\n'
                f'    <div class="section-head">\n      {RASTRO}\n      <h2 style="margin-top:1.25rem;">Leia também</h2>\n    </div>\n'
                f'    <div class="frentes blog-cards">\n' + '\n'.join(cartao_post(o) for o in outros) +
                f'\n    </div>\n  </div>\n</section>\n')
    return f"""<!-- ══════════════════════════ POST ══════════════════════════
     GERADO por scripts/montar.py a partir de src/_blog/{p["slug"]}.json. -->
<article class="post">
<header class="pagina-topo post-topo textura">
  <div class="wrap">
    <nav class="migalhas" aria-label="Você está aqui">
      <a href="index.html">Início</a><span aria-hidden="true">/</span><a href="blog/">Blog</a><span aria-hidden="true">/</span><span>{html.escape(p["categoria"])}</span>
    </nav>
    {RASTRO}
    <h1>{html.escape(p["titulo"])}</h1>
    <p class="lead">{html.escape(p["resumo"])}</p>
    <p class="post-meta">Por <strong>{html.escape(autores(p))}</strong>, da Tiradentes Moto Peças
      <span aria-hidden="true">·</span> <time datetime="{p["data"]}">{data_br(p["data"])}</time>{atualizado(p)}
      <span aria-hidden="true">·</span> {minutos(p)} min de leitura</p>
  </div>
</header>

<div class="section post__secao">
  <div class="wrap post__grade">
    <div class="post__corpo">
<figure class="post__capa moldura">
  <img src="assets/img/{p["capa"]}" alt="{html.escape(p["capa_alt"])}" width="{p["capa_w"]}" height="{p["capa_h"]}" fetchpriority="high">
</figure>

<div class="post__resposta">
  <p class="passo">Resposta rápida</p>
  <p>{p["resposta"]}</p>
</div>

{corpo}{autoria}{faq}

<section class="post__fontes" id="fontes">
  <h2>Fontes</h2>
  <ol>
{fontes}
  </ol>
  <p>Os números técnicos vêm do manual de cada moto. Se o manual da sua disser outra coisa, vale o da sua.</p>
</section>
    </div>

    <aside class="post__lado">
      <nav class="post__indice" aria-label="Nesta página">
        <p class="passo">Nesta página</p>
        <ol>
{toc}
        </ol>
      </nav>
    </aside>
  </div>
</div>
</article>
{leia}"""


def pagina_blog(todos):
    cards = '\n'.join(cartao_post(p, 'h2') for p in todos)
    return f"""<!-- ══════════════════════════ BLOG ══════════════════════════
     GERADO por scripts/montar.py a partir de src/_blog/*.json. -->
<section class="section section--muted">
  <div class="wrap">
    <div class="frentes blog-cards">
{cards}
    </div>
  </div>
</section>
"""


def blog_recentes():
    """Faixa da home: os três posts mais novos."""
    todos = posts()
    if not todos:
        return ''
    cards = '\n'.join(cartao_post(p) for p in todos[:3])
    return f"""<!-- ══════════════════════════ DO BLOG ══════════════════════════
     GERADO por scripts/montar.py: os três posts mais novos de src/_blog/. -->
<section class="section" id="blog">
  <div class="wrap">
    <div class="section-head">
      {RASTRO}
      <p class="passo" style="margin-top:1.25rem;">Do blog</p>
      <h2>Dúvida de moto, respondida por quem conserta</h2>
      <p class="lead">Óleo, revisão, consumo: o que mais aparece no balcão, explicado sem enrolação.</p>
    </div>
    <div class="frentes blog-cards">
{cards}
    </div>
    <p class="nota"><a class="link-inline" href="blog/">Ver todos os posts do blog</a></p>
  </div>
</section>
"""


def schema_post(p):
    url = BASE + url_post(p)
    negocio = {'@type': 'AutoRepair', 'name': 'Tiradentes Moto Peças', 'url': BASE}
    out = [{
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        'headline': p['titulo'],
        'description': p['descricao'],
        'image': BASE + 'assets/img/' + p['capa'],
        'datePublished': p['data'],
        'dateModified': p.get('atualizado', p['data']),
        'inLanguage': 'pt-BR',
        'articleSection': p['categoria'],
        'wordCount': len(texto_corrido(p).split()),
        'author': [{'@type': 'Person', 'name': a, 'worksFor': negocio, 'jobTitle': 'Responsável pela oficina'}
                   for a in p['autores']],
        'publisher': {'@type': 'Organization', 'name': 'Tiradentes Moto Peças', 'url': BASE,
                      'logo': {'@type': 'ImageObject', 'url': BASE + 'assets/img/logo-mark.png'}},
        'mainEntityOfPage': url,
        'url': url,
    }, {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Início', 'item': BASE},
            {'@type': 'ListItem', 'position': 2, 'name': 'Blog', 'item': BASE + 'blog/'},
            {'@type': 'ListItem', 'position': 3, 'name': p['titulo'], 'item': url},
        ],
    }]
    if p.get('faq'):
        out.append({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            'mainEntity': [{'@type': 'Question', 'name': f['p'],
                            'acceptedAnswer': {'@type': 'Answer', 'text': f['r']}} for f in p['faq']],
        })
    return out


def schema_blog(todos):
    return [{
        '@context': 'https://schema.org',
        '@type': 'Blog',
        'name': 'Blog da Tiradentes Moto Peças',
        'url': BASE + 'blog/',
        'inLanguage': 'pt-BR',
        'publisher': {'@type': 'Organization', 'name': 'Tiradentes Moto Peças', 'url': BASE},
        'blogPost': [{'@type': 'BlogPosting', 'headline': p['titulo'], 'url': BASE + url_post(p),
                      'datePublished': p['data']} for p in todos],
    }]


def llms_blog():
    linhas = ['Posts publicados em https://www.tiradentesmoto.com.br/blog/. Cada um começa por uma',
              'resposta curta; os números técnicos vêm do manual do proprietário de cada moto.', '']
    for p in posts():
        linhas.append(f'- [{p["titulo"]}]({BASE + url_post(p)}) ({data_br(p["data"])}): {sem_tags(p["resposta"])}')
    linhas.append('')
    return '\n'.join(linhas)


# A página do lojista (SPEC-2026-11-19-catalogo-lojistas, na pruma-plataform). O "50%" do título
# é trocado pelo desconto do CONFIG de assets/js/ponta-de-estoque.js quando a página abre.
PONTA = {
    'arquivo': 'ponta-de-estoque/index.html',
    'titulo': 'Ponta de estoque para lojistas — Tiradentes Moto Peças',
    'desc': 'Peças da ponta de estoque da Tiradentes Moto Peças com desconto para lojistas. '
            'Escolha as peças e a loja confirma pelo WhatsApp.',
    'h1': 'Ponta de estoque para lojistas — peças com <span data-desconto>50%</span> de desconto',
    'sub': 'A loja confirma a disponibilidade pelo WhatsApp.',
}

GERADAS = {'catalogo-revisoes': catalogo_revisoes, 'blog-recentes': blog_recentes,
           'form-revisao': form_revisao}


def secao(nome):
    if nome in GERADAS:
        return GERADAS[nome]()
    return ler(f'_secoes/{nome}.html')


def montar():
    faltando = [(a, s) for a, c in PAGINAS.items() for s in c['secoes']
                if s not in GERADAS and not (SRC / '_secoes' / f'{s}.html').exists()]
    if faltando:
        print('Seção declarada em PAGINAS que não existe em src/_secoes/:')
        for a, s in faltando:
            print(f'  {a}  ->  {s}.html')
        print('\nArquivos disponíveis:',
              ', '.join(sorted(p.stem for p in (SRC / '_secoes').glob('*.html'))))
        return 1

    todos = posts()
    sitemap = []   # (url, lastmod, prioridade)
    for arquivo, cfg in PAGINAS.items():
        corpo = '\n'.join(secao(s) for s in cfg['secoes'])
        corpo = corpo.replace('{{REV_NIVEIS}}', niveis_resumo())
        corpo = corpo.replace('{{FORM_LOCAL}}', LOCAL_DO_FORM.get(arquivo, 'outro'))
        # Toda página precisa de exatamente um <h1>. Na home ele vive no hero;
        # nas internas, este cabeçalho é quem o carrega.
        if 'h1' in cfg:
            corpo = topo(cfg['h1'], cfg['h1sub']) + corpo
        escrever(arquivo, cfg['titulo'], cfg['desc'], corpo, schemas(cfg['schema']))
        print(f'  {arquivo:16} {len(cfg["secoes"])} seções')
        sitemap.append((arquivo, PAGINAS_ATUALIZADAS, '1.0' if arquivo == 'index.html' else '0.8'))

    # ── blog: índice + um post por pasta ──
    if todos:
        corpo = (topo('Blog da Tiradentes',
                      'Dúvida de moto, respondida por quem conserta: óleo, revisão, consumo e o que mais '
                      'aparece no balcão.') + pagina_blog(todos))
        escrever('blog/index.html', 'Blog da Tiradentes Moto Peças: dúvidas de moto respondidas pela oficina',
                 'Óleo, revisão, consumo e manutenção de moto explicados pela oficina Tiradentes Moto Peças, '
                 'de Contagem/MG. Respostas diretas, com o que diz o manual de cada moto.',
                 corpo, schemas([], schema_blog(todos)))
        sitemap.append(('blog/index.html', todos[0]['data'], '0.7'))
        for p in todos:
            arquivo = url_post(p) + 'index.html'
            escrever(arquivo, p['titulo_seo'], p['descricao'], pagina_post(p, todos),
                     schemas([], schema_post(p)), og=(p['capa'], p['capa_alt']), tipo='article')
            sitemap.append((arquivo, p.get('atualizado', p['data']), '0.7'))
        print(f'  blog/            índice + {len(todos)} post(s)')

    # ── ponta de estoque: página de trabalho do lojista, divulgada em grupo de WhatsApp ──
    # Fora do sitemap e com noindex (decisão do Gabriel, 19/11/2026): quem chega é pelo link
    # compartilhado ou pelo item discreto no rodapé da home (rodape()).
    escrever(PONTA['arquivo'], PONTA['titulo'], PONTA['desc'],
             topo(PONTA['h1'], PONTA['sub']) + secao('ponta-de-estoque'), '',
             cabeca_extra='<meta name="robots" content="noindex, nofollow">\n'
                          '<link rel="stylesheet" href="assets/css/ponta-de-estoque.css">')
    print(f'  {PONTA["arquivo"]}  fora do sitemap')

    # sitemap sempre em sincronia com as páginas geradas
    urls = '\n'.join(
        f'  <url>\n    <loc>{BASE + a.removesuffix("index.html")}</loc>\n'
        f'    <lastmod>{d}</lastmod>\n    <changefreq>monthly</changefreq>\n'
        f'    <priority>{pr}</priority>\n  </url>'
        for a, d, pr in sitemap)
    (RAIZ / 'sitemap.xml').write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f'{urls}\n</urlset>\n')
    print(f'  sitemap.xml      {len(sitemap)} URLs')

    llms = RAIZ / 'llms.txt'
    texto = llms.read_text()
    for marca, gerar in (('revisoes', llms_revisoes), ('blog', llms_blog)):
        if f'<!-- {marca}:inicio -->' not in texto:
            print(f'  llms.txt         AVISO: sem os marcadores <!-- {marca}:inicio/fim -->, bloco não entrou')
            continue
        texto = re.sub(rf'(<!-- {marca}:inicio -->\n).*?(<!-- {marca}:fim -->)',
                       lambda m: m.group(1) + gerar() + m.group(2), texto, flags=re.S)
        print(f'  llms.txt         bloco "{marca}" atualizado')
    llms.write_text(texto)
    return 0


def topo(h1, sub):
    return (f'<section class="pagina-topo textura">\n'
            f'  <div class="wrap">\n'
            f'    {RASTRO}\n'
            f'    <h1>{h1}</h1>\n'
            f'    <p class="lead">{sub}</p>\n'
            f'  </div>\n'
            f'</section>\n\n')


OG_PADRAO = ('og-cover.jpg', 'Honda CB 300F dentro da oficina da Tiradentes Moto Peças, em Contagem/MG')


def medicao():
    """O <head> da medição. O trecho do meio é o do Google SEM alteração: o Search Console
    verifica o site por ele (support.google.com/webmasters/answer/9008080). O que vem antes
    respeita a recusa salva e desliga Signals e anúncio antes do 'config'."""
    if not GA_ID:
        return ''
    return f"""<!-- Medição: Google Analytics 4 da loja (scripts/montar.py, GA_ID). -->
<script>
try {{ if (localStorage.getItem('{CHAVE_ESCOLHA}') === 'recusou') window['ga-disable-{GA_ID}'] = true; }} catch (e) {{}}
window.dataLayer = window.dataLayer || [];
function gtag(){{dataLayer.push(arguments);}}
gtag('set', {{ allow_google_signals: false, allow_ad_personalization_signals: false }});
</script>
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id={GA_ID}"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){{dataLayer.push(arguments);}}
  gtag('js', new Date());

  gtag('config', '{GA_ID}');
</script>
<script src="assets/js/medicao-logica.js" defer></script>
<script src="assets/js/medicao.js" defer data-id="{GA_ID}"></script>"""


def escrever(arquivo, titulo, desc, corpo, schema_html, og=OG_PADRAO, tipo='website', cabeca_extra=''):
    pagina = ler('_layout.html')
    if cabeca_extra:
        pagina = pagina.replace('</head>', cabeca_extra + '\n</head>')
    if arquivo != 'index.html':   # só a home tem a capa com vídeo
        pagina = re.sub(r'<link rel="preload" as="image" href="assets/img/capa-poster[^>]*>\n', '', pagina)
    saida = (pagina
             .replace('{{TITULO}}', html.escape(titulo, quote=True))
             .replace('{{DESC}}', html.escape(desc, quote=True))
             .replace('{{URL}}', BASE + arquivo.removesuffix('index.html'))
             .replace('{{OG_TYPE}}', tipo)
             .replace('{{OG_IMAGE}}', BASE + 'assets/img/' + og[0])
             .replace('{{OG_ALT}}', html.escape(og[1], quote=True))
             .replace('{{MEDICAO}}', medicao())
             .replace('{{SCHEMA}}', schema_html)
             .replace('{{HEADER}}', cabecalho(arquivo))
             .replace('{{CORPO}}', corpo)
             .replace('{{FOOTER}}', rodape(arquivo)))
    destino = RAIZ / arquivo
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(relativo(saida, '../' * arquivo.count('/')))


def relativo(s, prefixo):
    """Página em subpasta (blog/…): todo caminho relativo do site ganha ../ na frente.
    Os pedaços em src/ são escritos sempre a partir da raiz; quem corrige é aqui."""
    if not prefixo:
        return s
    return re.sub(r'\b(href|src|poster)="(?![a-zA-Z][a-zA-Z0-9+.-]*:|#|/)([^"]*)"',
                  lambda m: f'{m.group(1)}="{prefixo}{m.group(2)}"', s)


if __name__ == '__main__':
    sys.exit(montar())
