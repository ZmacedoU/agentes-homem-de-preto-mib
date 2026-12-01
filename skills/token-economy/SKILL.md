---
name: token-economy
description: >-
  Disciplina de economia de tokens/cota para trabalho com agentes — cascata modelo ×
  effort por papel, orçamento de contexto, disciplina de cache e telemetria. Usar ao
  planejar uma missão multi-agente, escolher modelo/effort de um subagente, investigar
  consumo de cota ou calibrar a frota. Gatilhos: tokens, cota, custo, cascata, effort,
  modelo, cache, telemetria, "quanto vai custar", orçamento de contexto.
---

# Token economy — inteligência máxima onde há decisão crítica; cascata no resto

Skill interna (origem: plano 06 + auditoria 07 do mega-brain; fundamentos nos docs
oficiais Anthropic — effort, sub-agents, prompt caching, multi-agent research system).

## 1. A cascata (decida modelo E effort ANTES de delegar)
Régua vigente **desde 2026-07-27** (decisão do dono do projeto). Duas decisões separadas:

**Modelo — não mudou.** `opus` para orquestração/decisão crítica/implementação pesada/
segurança/dados/integrações/QA · `sonnet` para rotina estruturada · `haiku` para leitura.
**Fable 5 saiu da política por completo** (nem como fallback) — isso segue valendo.

**Effort — cascata REINTRODUZIDA em 2026-07-27.** O `xhigh` universal (que valeu por poucas
horas no mesmo dia) **custou agilidade**: tarefa mecânica ficou lenta demais — uma correção de
documentação levou ~20 min. Decisão do dono do projeto: *"reintroduzir a cascata de effort para voltarmos
a agilidade"*. **Só o effort variou; o modelo de cada papel ficou igual.**

| Papel da tarefa | Modelo | Effort | Por quê |
|---|---|---|---|
| Orquestração e decisão crítica: arquitetura, decomposição, integração final | opus | **xhigh** | Decisão errada no topo vira retrabalho na frota inteira |
| Gates: QA, segurança, código financeiro | opus | **xhigh** | **NÃO economize aqui** — rebaixar verificação é onde economia vira bug |
| Implementação pesada (back/front/dados/integrações/ia) | opus | **high** | Precisa de raciocínio, mas não do teto |
| Trade-off de produto / critério de aceite (analista) | opus | **high** | Idem: raciocínio sim, teto não |
| Rotina estruturada: plataforma, tokens/tema, docs, design guiado por checklist, telemetria | sonnet | **medium** | O conteúdo vem do código/brain, não de raciocínio profundo |
| Leitura/varredura/inventário/grep (scout) | haiku | **low** | Caso de uso oficial do tier barato |

Agentes por tier de effort: **xhigh** = `orquestrador`, `qa-qualidade`, `qa-deterministico`,
`engenheiro-seguranca-sso` · **high** = `arquiteto-backend`, `engenheiro-dados`,
`engenheiro-frontend`, `engenheiro-integracoes`, `engenheiro-ia`, `analista-produto` ·
**medium** = `engenheiro-plataforma`, `design-system`, `design-review`, `documentador`,
`token-controller` · **low** = `scout`. (`effort` é campo oficial do runner:
`low|medium|high|xhigh|max`.)

- 🔒 **Piso inegociável:** os quatro papéis em `xhigh` **nunca** rebaixam.
- ⬆️ **Suba pontualmente** um `medium` quando a tarefa for **fundacional** (redesign de tokens,
  incidente de infra, ADR estruturante) — a cascata é o padrão, não uma camisa de força.

Números que sustentam a cascata: lead forte + workers médios superou o modelo topo sozinho em
+90,2% (Anthropic); multi-agente custa ~15× um chat — só compensa se os baratos forem baratos;
e a medição da Anthropic de que effort `medium` iguala resultado com **−76% de tokens de saída**
volta a valer como justificativa direta dos tiers `medium`/`high` — **exceto nos gates**, onde
o teto é mandatório por política.

## 2. Orçamento de contexto (por delegação)
- **Ida (briefing):** referências cirúrgicas (`arquivo:linha`, nota específica) — nunca
  "leia o brain inteiro". Alvo: briefing ≤ ~1k tokens + os arquivos que o agente vai abrir.
- **Volta (retorno):** resumo destilado **≤ 1–2k tokens** (o que mudou · arquivos ·
  evidência · pendências). Nunca raciocínio bruto nem dump de arquivo.
- Skills em vez de agent.md gordo: procedimento repetido vira skill (dormente ≈ dezenas de
  tokens; corpo só carrega quando dispara; não invalida cache).

## 3. Disciplina de cache
- Cache de prompt: TTL ~5 min para sessão de subagente — agrupe delegações do mesmo agente.
- **Nunca troque model/effort no meio de sessão longa** (invalida 100% do cache); fork
  herda o cache do pai; `/clear` entre tarefas não relacionadas.

## 4. Telemetria (medir antes de mexer)
- `/usage` (breakdown por subagente/skill/MCP) · OTel `claude_code.token.usage`
  (`cacheRead/cacheCreation`, `query_source`, `agent.name`) · `/context` · `ccusage`.
- Baseline de 2–3 missões antes de recalibrar; comparar cota/missão antes×depois.
- Dono do número: agente `token-controller` (quando instalado).

## 5. Camada operacional — menos código, menos output
Cota também se queima **por volume**: código a mais vira contexto a mais em toda sessão futura;
comando verboso vira despejo bruto no contexto agora.

- **Ponytail = lente de simplicidade obrigatória em tarefa de código.** Menos código = menos
  contexto = menos cota, e menos superfície de bug. Escada da preguiça antes de escrever
  ([`ponytail`](../ponytail/SKILL.md)); diff pela lente antes do PR
  ([`ponytail-review`](../ponytail-review/SKILL.md)); gordura acumulada numa subárvore
  ([`ponytail-audit`](../ponytail-audit/SKILL.md)); atalho adiado vira ledger, não amnésia
  ([`ponytail-debt`](../ponytail-debt/SKILL.md)). Família completa: `ls .claude/skills/ponytail*`.
  Equivalente nativo do harness: `/simplify` (e `/code-review`, se disponível na sessão).
- **RTK = padrão para comando de terminal com output grande** (build, testes, typecheck, lint,
  `git diff`, `docker logs`): comprime a saída antes dela entrar no contexto
  ([`rtk-token-killer`](../rtk-token-killer/SKILL.md)). Instalado, com hook automático na tool
  **Bash**; na tool **PowerShell** só comprime se você escrever `rtk ...`. O resumo comprimido
  **nunca** serve como evidência de gate: se o compacto não bastou, busque o RAW antes de concluir.

**A regra que amarra tudo: menos contexto desperdiçado, SEM cortar validação.** Economia é sobre
*ruído* — nunca come gate, teste, evidência de falha, segurança ou acessibilidade. Se a escolha
é entre gastar tokens e verificar de verdade, gaste.

## Anti-padrões (recusar)
"Tudo no modelo topo por garantia" (opus onde sonnet/haiku resolve) · gastar um opus lendo/
varrendo em vez de mandar o `scout` · economizar no QA/segurança · reportar economia sem número
antes×depois · rebaixar tier (ou effort) no meio da missão por pânico de cota · cortar validação,
teste ou a11y em nome de "menos código" · fechar missão com resumo comprimido no lugar da
evidência real da falha.
