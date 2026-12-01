---
name: rtk-token-killer
description: >-
  Use RTK (Rust Token Killer) to reduce bash/tool output read by coding agents.
  Trigger when working with long terminal output, builds, tests, lint, git diff,
  grep/search, logs, docker/kubectl, gh, CI traces, or when the user asks about
  token economy, output compression, rtk, token killer, saving context, or reducing
  Claude/agent cota. Prefer explicit `rtk ...` commands first; install hooks only
  after project/operator approval.
license: Apache-2.0
---

<!--
  Procedência MIB — 2026-07-27:
  Estudado de https://github.com/rtk-ai/rtk via checkout local.
  RTK é CLI/proxy Rust que filtra saída de comandos antes de entrar no contexto do agente.
  Não instalado automaticamente neste pacote. Hook/plugin só com aprovação por ambiente.
-->

# RTK token killer — output compacto para agentes

RTK reduz a **saída de bash** que o agente lê. Ele não promete cortar a conta/cota total na mesma proporção, porque prompt, histórico e resposta do modelo continuam existindo. O ganho real é evitar despejo gigante de terminal no contexto.

## Quando usar

Use RTK quando o trabalho envolver:

- `git status`, `git diff`, `git log`, `gh pr/issue/run`;
- testes e builds: `npm test`, `vitest`, `playwright`, `pytest`, `go test`, `cargo test`, `tsc`, `next build`;
- lint/format: ESLint, Biome, Ruff, Prettier, golangci-lint;
- logs: `docker logs`, `kubectl logs`, arquivos `.log`;
- buscas grandes: `grep`, `rg`, `find`, árvore de arquivos;
- respostas HTTP grandes: `curl`, `wget`;
- qualquer comando que normalmente despejaria centenas ou milhares de linhas.

## Padrão operacional nos MIBs

1. Para leitura/busca via terminal, prefira:
   - `rtk grep "termo" .`
   - `rtk find "*.ts" .`
   - `rtk read arquivo.ts`
2. Para Git:
   - `rtk git status`
   - `rtk git diff`
   - `rtk git log -n 20`
3. Para validação:
   - `rtk test npm test`
   - `rtk vitest`
   - `rtk pytest`
   - `rtk tsc`
   - `rtk next build`
4. Se um comando falhar e o output filtrado não bastar, usar o caminho de raw/tee indicado pelo RTK ou repetir pontualmente com saída completa.
5. Nunca esconder evidência crítica: se o filtro compactou demais, buscar o log bruto antes de concluir.

## Instalação segura

RTK suporta Hermes e vários agentes, mas hooks automáticos mudam comandos antes da execução. Em ambiente com segredos/produção, faça em fases:

### Fase 0 — sem hook

Instalar binário e usar explicitamente `rtk ...` em comandos grandes.

### Fase 1 — hook por projeto ou ambiente controlado

- `rtk init --agent hermes` para Hermes.
- `rtk init -g` para Claude Code.
- Desativar telemetria: `export RTK_TELEMETRY_DISABLED=1` e/ou `rtk telemetry disable`.
- Excluir comandos sensíveis se necessário no config:

```toml
[hooks]
exclude_commands = ["curl", "playwright"]
```

### Fase 2 — medição

Rodar:

```bash
rtk gain
rtk gain --history
rtk discover --all --since 7
rtk session
```

## Guardrails

- RTK filtra saída, não substitui validação.
- Não usar para esconder erro de build/teste.
- Não ativar telemetry em ambiente de produção sem decisão explícita.
- Não instalar hook global em máquina de produção sem rollback claro.
- Sempre preservar exit code: falhou continua falhou.
- Em tarefa financeira, auth, RLS ou produção: se houver dúvida, leia raw output.

## Como combinar com Ponytail

- **Ponytail** reduz código/prosa/complexidade antes de escrever.
- **RTK** reduz output de terminal enquanto valida.
- Juntos: menos coisa construída, menos log no contexto, mais cota para raciocínio e QA.
