---
name: rtk-token-killer
description: >-
  Comprimir a saída de comandos de terminal antes que ela entre no contexto (RTK —
  Rust Token Killer): hook automático na tool Bash, chamada explícita `rtk ...` na
  tool PowerShell. Usar antes de rodar qualquer comando de output grande: build,
  typecheck, lint, suíte de testes, git diff/log, docker logs. Gatilhos: "output
  gigante", "estourou o contexto", "rodar o build/os testes", rtk, comprimir saída,
  log enorme, "quantos tokens esse comando gasta", terminal verboso.
license: Apache-2.0
---

<!--
  Skill AUTORAL do MIB. Não vendoriza nada do upstream: é documentação de uso do RTK
  (https://github.com/rtk-ai/rtk, Apache-2.0), escrita a partir do README público.
  Se o comportamento real do rtk divergir do descrito aqui, o rtk manda — corrija esta skill.
-->

# RTK (Rust Token Killer) — comprimir saída de comando, sem perder a verdade

RTK é um **proxy de CLI em Rust**: você chama `rtk <comando>`, ele roda o comando de verdade e
devolve ao LLM um **resumo estruturado** em vez do despejo bruto (o projeto reporta 60–90% menos
tokens). Saída de build/teste/diff é o maior sorvedouro de contexto numa sessão de agente — por
isso este é o par operacional da skill `token-economy`.

> O RTK é um **binário à parte**: esta skill não o instala. Confira com `rtk --version` e
> `rtk gain`. Se não existir, **ignore a skill e rode o comando nativo** — nunca trave a tarefa por isso.

## 0. Como o RTK entra na sessão

Com `rtk init -g`, o RTK registra um hook **PreToolUse** com matcher **`Bash`**.

⚠️ **O matcher é `Bash` e só.** A tool **PowerShell não é interceptada**: ali a compressão só
acontece se você escrever `rtk ...` na mão.

```bash
# Bash tool — o hook já comprime; rode o comando nativo
pnpm -w test
```

```powershell
# PowerShell tool (PS 5.1 — sem && / ||) — chame o rtk explicitamente, com fallback
if (Get-Command rtk -ErrorAction SilentlyContinue) { rtk vitest } else { pnpm -w test }
```

Se um `rtk ...` falhar por qualquer motivo: **não é erro da tarefa.** Rode o nativo e siga.

## 1. Antes do RTK: as tools nativas do harness

Leitura e busca de arquivo **não passam pelo terminal**: use **Read / Grep / Glob**, que já são
econômicas. `rtk read|grep|ls|find` só valem dentro de um pipeline de shell. O ganho real do RTK
está nos comandos **sem tool equivalente**: build, teste, typecheck, lint, git, docker.

## 2. Comandos que valem a pena

| Situação | RTK explícito (PowerShell) | Nativo (no Bash o hook já comprime) |
|---|---|---|
| O que mudou na sessão | `rtk git status` | `git status --short` |
| Diff de trabalho | `rtk git diff` | `git diff` |
| Histórico | `rtk git log` | `git log --oneline -20` |
| Typecheck | `rtk tsc` | `npx tsc --noEmit` |
| Lint | `rtk lint` | `npm run lint` |
| Testes (por runner) | `rtk vitest` · `rtk jest` · `rtk pytest` | `npm test` |
| Dependências | `rtk pnpm list` | `pnpm list --depth 0` |
| Logs de container | `rtk docker logs <ctr>` | `docker logs --tail 200 <ctr>` |

Outros reais: `rtk gh pr|issue|run`, `rtk playwright`, `rtk go test`, `rtk cargo test|build|clippy`,
`rtk ruff check`, `rtk kubectl pods`, `rtk gain`, `rtk discover`.

⚠️ **Não invente comando.** Não existe `rtk test <cmd>` genérico — é por runner. Se o comando que
você quer não está listado, provavelmente não é suportado: rode o nativo.

## 3. Quando NÃO usar RTK (resumo é perda de informação)

Resumo é **lossy por construção**. Use o comando **cru** quando o byte importa:

- **Stack trace de falha crítica** — a linha exata, o frame exato, a mensagem inteira.
- **Diff que vai virar patch** — qualquer saída que você vai copiar, aplicar ou colar num PR.
- **Saída que será parseada** por script, teste ou outro agente (`--json`, CSV).
- **Evidência de DoD / gate** (`gate-deterministico`, `qa-deterministico`): o artefato de
  evidência é a saída real, não um resumo dela.
- **Comando que escreve em produção** (banco, seed, deploy): leia tudo.

### Regra de escalada — o compacto é a primeira leitura, nunca a última palavra

**Se o resumo não bastou para concluir, busque o RAW ANTES de concluir.** É proibido fechar uma
missão com "o teste falhou em algum lugar" porque o compacto cortou o traceback.

- Ligue o **tee** do RTK (`[tee] enabled = true`, `mode = "failures"` no `config.toml`): a saída
  completa de quem falhou fica em arquivo, e o caminho vem na própria saída do rtk.
- Comando que não passou pelo rtk: redirecione para arquivo **fora do repo** (scratchpad da sessão)
  e leia com a tool Read usando `offset`/`limit`:

```bash
pnpm -w test > "$SCRATCH/test.log" 2>&1; echo "exit=$?"
```
(Prefira a **Bash tool** para esse redirect: no PowerShell 5.1, `2>&1` em executável nativo vira
`NativeCommandError` e estraga o exit code.)

## 4. Telemetria: manter desligada

O RTK vem com telemetria **desligada por padrão (opt-in)**. Em máquina que carrega segredos de
produção, a política recomendada é manter assim. Cinto e suspensório:

```bash
rtk telemetry status      # conferir
rtk telemetry disable     # desligar explicitamente
export RTK_TELEMETRY_DISABLED=1   # trava por env, vence config
```

## 5. Instalar e mexer no hook é decisão do operador

O hook é código de terceiro rodando a cada comando. **Um agente não instala, não troca o hook e não
edita `settings.json` ou `exclude_commands` sem ordem explícita do operador** (isso é config do
harness dele, fora do escopo de qualquer tarefa). Saída de emergência, só sob ordem:
`rtk init -g --uninstall`. Sugestão de `exclude_commands`: `["curl", "playwright"]` (curl é
parseado; Playwright entrega valor no PNG, não no stdout).

## Anti-padrões (recusar)

Escrever runbook/CI/script que assume `rtk` no PATH (está na máquina de quem instalou, não na CI
nem na do colega) · mexer no hook sem ordem do operador · usar resumo comprimido como evidência de
gate/DoD · concluir "falhou, não sei por quê" sem ter ido buscar o RAW · inventar subcomando ·
ligar telemetria · gastar tokens narrando o estado do RTK em vez de simplesmente rodar o comando.
