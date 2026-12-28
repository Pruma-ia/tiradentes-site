# Como mexer no site

## Ver o site

```bash
cd ~/pruma_dev/tiradentes-site
python3 -m http.server 4173      # http://localhost:4173
```

No ar: **https://www.tiradentesmoto.com.br/**

## ⚠️ O site é MONTADO — não edite os .html da raiz

`index.html` (a página única, com o menu rolando até cada parte),
`servicos.html` e `pecas.html` (os dois guias de consulta) e `revisoes.html`
(o catálogo de revisões) são **gerados**. Qualquer coisa escrita neles é perdida na próxima montagem.

Edite em `src/` e rode:

```bash
python3 scripts/montar.py
```

| Quero mudar | Edito |
|---|---|
| Cabeçalho, menu, logo | `src/_header.html` |
| Rodapé | `src/_footer.html` |
| Texto de uma seção | `src/_secoes/<nome>.html` |
| Título e descrição de uma página (SEO) | `PAGINAS`, no topo de `scripts/montar.py` |
| Quais seções cada página tem | `PAGINAS`, no mesmo lugar |
| Endereço, horário, telefone nos dados de busca | `src/_schema-negocio.json` |
| Perguntas frequentes | `src/_schema-faq.json` **e** `src/_secoes/duvidas.html` |
| Preço ou item de revisão, modelo de moto | `src/_revisoes.json` (gera a página Revisões, a faixa da home, o schema e o `llms.txt`) |
| Formulário de revisão (home e topo de Revisões) | campos e lista de motos: `form_revisao()` em `scripts/montar.py` (a lista sai de `src/_revisoes.json`); validação e texto da mensagem: `assets/js/revisao-form-logica.js`. A frase do começo ("Olá! Vim pelo site e quero agendar uma revisão.") é a que a Tina reconhece: mudar aqui pede mudar lá |
| Post do blog (novo ou existente) | `src/_blog/<slug>.json`, um arquivo por post (gera `blog/<slug>/`, o índice, a faixa da home, o schema, o sitemap e o `llms.txt`). Diagramas em `src/_blog/_diagramas/`. Voz da marca: `.agents/product-marketing.md` |
| WhatsApp e horário do selo "aberto agora" | `CONFIG`, no topo de `assets/js/main.js` |
| Cores e tipografia | bloco `:root` em `assets/css/style.css` |

O `montar.py` também reescreve o `sitemap.xml` sozinho. Mexeu numa página fixa
(texto, menu, rodapé)? Atualize `PAGINAS_ATUALIZADAS` no topo dele, que vira o
`<lastmod>` dessas páginas. Post atualizado leva `"atualizado": "AAAA-MM-DD"` no JSON.

## Publicar

```bash
git add -A && git commit -m "o que mudou" && git push
```

O GitHub Pages atualiza em 1 a 2 minutos.

## Vídeo da capa

Montado a partir do material bruto em `assets/incoming/thales-v2/`:

```bash
python3 scripts/montar-video-capa.py
```

As cenas (qual arquivo, de que segundo, por quanto tempo) ficam na lista
`CENAS`, no topo do script. Saem duas versões: larga para computador e em pé
para celular — o site escolhe sozinho.

## Colocar fotos e vídeos novos

1. Jogue os arquivos em `assets/incoming/` (sem renomear nem redimensionar).
2. `python3 scripts/importar-midia.py`
3. `python3 scripts/montar.py`

## Trocar o logo

```bash
python3 scripts/usar-logo.py ~/caminho/do/logo.png
python3 scripts/montar.py
```

## Gerar um arquivo para revisão

```bash
python3 scripts/gerar-para-compartilhar.py
```

Gera `tiradentes-revisao.html` com tudo embutido, abre offline.
⚠️ Ele empacota **só a home** — as outras páginas ficam de fora.

Para um post do blog, passe o slug:

```bash
python3 scripts/gerar-para-compartilhar.py qual-oleo-usar-na-moto
```

Gera `tiradentes-revisao-<slug>.html`, com uma nota no fim (fora do site) listando o
que o Thales precisa aprovar, tirada do campo `conferir` do JSON.

## Medição (Google Analytics)

O site conta visitas e cliques no Google Analytics 4 **da loja** (conta no Google da Tiradentes).

| Quero | Onde |
|---|---|
| Trocar o ID da métrica (`G-…`) | `GA_ID`, no topo de `scripts/montar.py`, e rodar `montar.py` |
| Tirar a medição do site inteiro | deixar `GA_ID = ''` e rodar `montar.py`; a página de privacidade continua no ar e precisa ser reescrita ou tirada de `PAGINAS` |
| Marcar um lugar novo de clique | `data-local="<lugar>"` no elemento em `src/`, e o lugar na lista `LUGARES` de `assets/js/medicao-logica.js` |
| Mudar o aviso de cookies | `assets/js/medicao.js` (texto) e o bloco "aviso de cookies" de `assets/css/style.css` |
| Mudar a página de privacidade | `src/_secoes/privacidade.html` (o Thales aprova o texto) |

Eventos que chegam no Analytics: `clique_whatsapp`, `clique_mapa` e `clique_instagram`, cada um
com o parâmetro `local` (de que parte do site saiu o clique), e `formulario_revisao`, quando o
formulário de revisão abre o WhatsApp (`local` = `home` ou `revisoes`). Nome, moto, ano e km nunca
vão ao Google: ficam só na mensagem do WhatsApp.

⚠️ **O site mede sem pedir licença antes, e isso só vale enquanto a medição for só contagem.** O
guia de cookies da ANPD (2022, p. 24 e 26) aceita o legítimo interesse para contar visitas de
forma agregada, sem anúncio e sem perfil, com aviso e com como recusar. Por isso a tag sai com
Google Signals e personalização de anúncio desligados. **Ligar Google Signals, Google Ads, pixel
do Meta ou Tag Manager muda isso:** antes, o aviso tem de pedir o "aceito" e só medir depois dele.

⚠️ **Nunca ponha dado da pessoa (nome, telefone, e-mail) no `href` de um link que sai do site.** A
medição aprimorada do GA4 pode mandar o endereço inteiro do link ao Google. Na Ponta de estoque, o
pedido entra no link do WhatsApp só no clique (`falhou()`, em `assets/js/ponta-de-estoque.js`).

Testes: `node --test tests/*.test.mjs`.
