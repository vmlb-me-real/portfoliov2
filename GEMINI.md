# Regras e Contexto do Projeto (`portfoliov2`)

## Origem e Estrutura (Webflow)
- **Site criado e exportado pelo Webflow:** sempre leve isso em conta ao analisar ou editar qualquer página, estilo ou script.
- Respeite a estrutura HTML, os breakpoints e as classes geradas pelo Webflow (`css/webflow.css`, `css/vizmos-sublime-site.webflow.css`, `js/webflow.js` e classes `w-*`). Evite reescrever padrões do Webflow sem necessidade.
- O site possui páginas em **inglês** (raiz e `work/`) e versões correspondentes em **português** (`pt/` e `pt/work/`).

## Comunicação e Forma de Trabalho
- O dono do projeto não é programador: explique tudo em **português simples e de forma concisa**, sem excesso de termos técnicos.
- Faça **somente as mudanças pedidas** (alterações pequenas e iterativas) e preserve todo o comportamento existente fora do escopo.
- Se houver dúvida importante sobre o que deve ser alterado, **pergunte antes de modificar**.
- **Paridade EN / PT:** quando uma alteração for feita numa página em inglês, aplique também a mudança equivalente na página correspondente em português (e vice-versa, quando aplicável), adaptando diferenças de texto ou estrutura.

## Git e Publicação
- A branch de trabalho é **`staging`**. Não promova, altere ou sincronize a branch `main` sem autorização explícita.
- **Não faça `commit` nem `push`** até que o usuário peça explicitamente. Quando pedir, confira o diff, inclua apenas mudanças relevantes e nunca force o push.
- Não gere nem altere avaliações (“assessments”) de pull requests.

## Customizações Manuais Existentes (Fora do Webflow)
- **Sliders nas páginas Petches** (`work/bridging-the-gap-between-adopters-pets-and-shelters.html` e `pt/work/bridging-the-gap-between-adopters-pets-and-shelters.html`):
  - Os 3 sliders problemáticos foram substituídos por **Swiper 11.2.10** (`js/swiper-bundle-11.2.10.min.js` e `css/swiper-bundle-11.2.10.min.css`), mantendo a aparência e as classes principais.
  - É imprescindível preservar a classe `.project-slide-image`, usada por scripts do site (incluindo o visualizador de imagens).
  - Outros sliders do site (como o slider do CV) continuam usando o componente nativo do Webflow.
- **Grid de Petches:**
  - Os 4º e 5º `.project-grid-image-wrapper` (sliders) ocupam 2 colunas no grid de 4 colunas, mantendo alinhamentos Align/Stretch e Justify/Center.
  - `.project-grid-image-wrapper.is-diagram` ocupa 4 colunas em todos os breakpoints em que `.project-content-grid-wrapper` é grid; em `767px` ou menos, mantém o layout flex vertical.
- **Loops de imagens nas homes:** controlados separadamente por bloco `.image-toogle-block` via `js/home-image-loops.js` (`.alternate-image`).
- **Transição e fade entre páginas:** centralizados em `js/page-transition.js` e `css/page-transition.css` (750 ms usando `html::before`, para evitar opacidade no `body` e reduzir flicker de `backdrop-filter`).
