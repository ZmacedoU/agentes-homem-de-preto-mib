---
name: token-economy
description: >-
  Disciplina de economia de tokens/cota para trabalho com agentes — cascata modelo ×
  effort por papel, orçamento de contexto, disciplina de cache e telemetria. Usar ao
  planejar uma missão multi-agente, escolher modelo/effort de um subagente, investigar
  consumo de cota ou calibrar a frota. Gatilhos: tokens, cota, custo, cascata, effort,
  modelo, cache, telemetria, "quanto vai custar", orçamento de contexto.
---

# Token economy — Opus 5 / Sonnet 5 / Haiku 4.5

Skill interna dos Homens de Preto. Política ativa em 2026-07-27:
**sem Fable 5**, por custo alto. A frota usa **Opus 5**, **Sonnet 5** e **Haiku 4.5**.

## 1. Cascata atual

| Papel da tarefa | Modelo | Effort | Modo |
|---|---|---|---|
| Decisão crítica: arquitetura, decomposição, integração final | Opus 5 (`model: opus`) | `xhigh` | `ultracode` + `workflows` |
| Implementação: back/front/dados/integrações/IA | Opus 5 (`model: opus`) | `xhigh` | `ultracode` + `workflows` |
| Gates: QA, segurança, código financeiro, RLS, produção | Opus 5 (`model: opus`) | `xhigh` | `ultracode` + `workflows` |
| Rotina estruturada: infra, tokens/tema, docs, medição | Sonnet 5 (`model: sonnet`) | `xhigh` | `ultracode` + `workflows` |
| Leitura/varredura/inventário | Haiku 4.5 (`model: haiku`) | `xhigh` | `ultracode` + `workflows` |

## 2. Economia de cota

- Não economizar reduzindo `effort`: o padrão atual é `xhigh`.
- Economizar roteando certo:
  - leitura para scout/Haiku 4.5;
  - rotina para Sonnet 5;
  - decisão, código e gate para Opus 5.
- **Ponytail antes de escrever:** cortar overengineering, reaproveitar código existente, stdlib/nativo antes de dependência, mínimo que funciona com validação mínima.
- **RTK durante terminal:** para comandos longos, usar `rtk git diff`, `rtk grep`, `rtk read`, `rtk test <cmd>`, `rtk tsc`, `rtk next build`, `rtk pytest` etc. Se o resumo compacto não bastar, ler raw/tee antes de concluir.
- Briefings devem ser destilados: passe referências cirúrgicas, não o Brain inteiro.
- Retornos devem ser curtos: o que mudou, arquivos, validação, pendências.

## 3. Disciplina de cache

- Cache de prompt: TTL curto em subagente, agrupe delegações parecidas.
- Nunca trocar `model`/`effort` no meio de sessão longa.
- `/clear` entre tarefas não relacionadas.

## 4. Telemetria

- Medir antes/depois com `/usage`, `/context`, OTel ou `ccusage` quando disponível.
- Dono do número: `token-controller`.

## Anti-padrões

- Reintroduzir Fable 5 sem ordem explícita.
- Scout de leitura em modelo topo.
- Dump de Brain inteiro para todo agente.
- Relatório gigante como handoff.
- Trocar modelo/effort no meio da missão.
