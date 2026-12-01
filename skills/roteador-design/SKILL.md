---
name: roteador-design
description: >-
  Escolhe e carrega a skill de design certa (impeccable, Emil Kowalski, taste-skill) para
  cada trabalho de UI, sem empilhar skills que se contradizem. Usar SEMPRE antes de criar,
  alterar, animar, revisar ou testar interface (tela, componente, landing, dashboard,
  formulário, tokens/tema, motion), mesmo quando o pedido não cita skill nenhuma.
  Gatilhos: UI, tela, componente, frontend, landing, dashboard, animação, motion, design
  system, tokens, polish, redesign, revisão de design, a11y visual, responsivo.
---

# Roteador de design — qual skill carregar, e como

A tarefa toca interface. Siga 4 passos: **classificar → carregar (1 primária + no máx.
1 secundária) → executar dentro das regras → reportar**. Não é para backend puro.

## 1. Classificar

| Classe da tarefa | Carregue | Observação |
|---|---|---|
| Refino de UI existente (produto, dashboard, form) | `impeccable` + subcomando: `polish` `layout` `typeset` `colorize` `clarify` `distill` `quieter` `bolder` `adapt` `harden` `optimize` `onboard` `delight` | secundária: `emil-design-eng` |
| Tela/seção nova em app que já tem identidade | `emil-design-eng` para construir com os componentes e tokens existentes → `impeccable polish <tela>` no fim | herda o mundo visual; sem torneio de direção |
| Landing / marketing / portfólio | `design-taste-frontend` | + 1 estilo SÓ se o brief nomear e se a sua versão do taste-skill o tiver: `minimalist-ui` · `industrial-brutalist-ui` · `high-end-visual-design` |
| Redesign de site de marketing | `redesign-existing-projects` | melhora o que existe, não reescreve |
| Construir animação/transição | `animate` | + `apple-design` (gesto, drag, sheet, spring) ou `motion-dev-animations` (API do Motion, se o projeto já usa) |
| "O que dá pra animar?" · auditoria de motion | `find-animation-opportunities` · `improve-animations` | só leitura/plano |
| Web app no celular (PWA, touch, 100vh, safe-area) | `mobile-native` | |
| Tokens / tema / design system | `impeccable extract` | + `colorize` ou `typeset`; `document` só se o briefing pedir DESIGN.md |
| Revisão de design (diff/PR) | `impeccable audit` + `detect` | + `review-animations` (ler) se há motion · `web-design-guidelines` p/ a11y |
| QA de UI (erro, vazio, i18n, overflow) | `impeccable harden` **como checklist, sem editar** + `detect` | + `mobile-native` se mobile |
| Toasts (Sonner) | `ask-sonner` | |
| Escolher lib de UI / nova dependência | `pick-ui-library` (ler) | o que já está no `package.json` vence |
| Expo/React Native · Swift | `animate-expo` · `write-swift` | |
| Nomear um efeito de motion | `animation-vocabulary` | |

Fora da tabela: `brandkit` e `imagegen-frontend-web`/`-mobile` só geram imagem de referência
(exigem gerador de imagem; só se pedirem) · `stitch-design-taste` só para Google Stitch ·
`full-output-enforcement` só quando o briefing exigir arquivo completo · `prototype` é
**manual** (várias versões = escopo maior; nunca por conta própria) · `frontend-design` foi
absorvido pelo `impeccable` (use só se ele falhar).

## 2. Carregar do jeito certo

- **Sempre com `args` descrevendo a tarefa concreta**: `Skill(animate, args: "entrada do card
  em src/Card.tsx")`, `Skill(impeccable, args: "polish src/app/dashboard")`. Sem `args`, as
  skills do Emil só devolvem uma saudação e param, e o `impeccable` abre um menu: num
  subagente isso encerra o trabalho sem nada feito.
- **Manual-only** (`pick-ui-library`, `review-animations`): o modelo não consegue invocá-las.
  Leia o arquivo como referência, na pasta irmã desta skill (`../review-animations/SKILL.md`
  + `STANDARDS.md`; `../pick-ui-library/SKILL.md`), e aplique à tarefa, ignorando a
  "Initial Response".
- **No máximo 2 skills de craft por tarefa.** Nunca empilhe skills de estética
  (taste + high-end + impeccable): elas brigam entre si.
- `design-taste-frontend` custa ~22k tokens: só na classe landing/marketing/portfólio. Ela
  mesma exclui dashboards e UI de produto.

## 3. Regras de execução (valem acima de qualquer skill)

1. **Hierarquia:** briefing e instruções do agente > marca e tokens do projeto (brandbook,
   DESIGN.md, design-system) > gosto da skill. Skill é referência de craft, não autoridade
   sobre fluxo, escopo ou marca. Fonte, cor ou ícone que a skill "baniu" mas o projeto usa:
   **o projeto vence**. Proponha a troca ao design-system, não troque.
2. **Motion:** regra de motion do projeto ("motion sempre/épico", "só CSS puro", "sem
   dependência JS") decide **se** anima e **com que ferramenta**. As skills do Emil
   (`animate`, `apple-design`) calibram o **como**: curva, duração, origem, interrupção,
   `prefers-reduced-motion`. Sem regra do projeto, UI de produto segue o Emil (movimento
   justificado, proporcional à frequência, <300 ms); movimento cinematográfico ou contínuo
   (taste, high-end) só em landing/portfólio.
3. **Subagente não conversa com o humano.** Nunca rode `impeccable init`, `shape`,
   `critique`, `live` ou `generate`, nem rodada de direção/`concept-seed`, e não chame
   AskUserQuestion. O `impeccable context` manda "tentar a entrevista mesmo assim"
   (`AUTONOMY_DIRECTIVE_CHECK`): em subagente, o briefing é a resposta. Infira dele,
   **decida e sinalize** em "Decisões tomadas no caminho". Mundo visual inteiro novo sem
   direção no briefing: devolva como pendência, não invente uma identidade.
4. **Sem efeito colateral fora do escopo:** não crie `PRODUCT.md`/`DESIGN.md`, não ligue
   `/impeccable hooks`, não rode `live`/servidor de dev contra banco de produção, e não
   adicione dependência (mesmo que uma skill recomende) fora da regra de dependência do
   projeto, salvo se o briefing pedir.
5. **impeccable, passo a passo** (no Git Bash, use barras normais):
   - `sh ~/.claude/skills/impeccable/scripts/impeccable context`, 1x por sessão. Sem
     `PRODUCT.md`, ajuste pontual segue no código existente; não bloqueie.
   - Leia `reference/craft-floor.md` antes de editar.
   - Ao terminar, rode **1x** `sh ~/.claude/skills/impeccable/scripts/impeccable detect
     --json <arquivos alterados>`. É determinístico e leva menos de 1 s; é o gate objetivo
     de design. Corrija ou justifique cada achado.
   - Se o launcher falhar, siga lendo `PRODUCT.md`/`DESIGN.md` se existirem.
6. **Passes limitados:** construir → inspecionar 1 rodada (desktop + mobile) → corrigir em
   lote → no máximo 1 confirmação. Sem loop aberto de polimento.
7. **Sessão principal (humano presente)** pode usar os fluxos interativos do impeccable
   (`init`, `shape`, `critique`, `live`), mas o usuário prefere decisão assumida e sinalizada
   a pergunta bloqueante: pergunte só o que muda o resultado (identidade visual nova, marca).

## 4. Reportar

No retorno (formato `handoff-destilado`), inclua `Skills carregadas: <nome + subcomando>` e,
se rodou o detector, `detect: N achados → M corrigidos, K justificados`.
