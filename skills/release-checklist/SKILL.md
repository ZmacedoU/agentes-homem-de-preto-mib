---
name: release-checklist
description: >-
  Checklist de release/deploy seguro — pre-flight, deploy reprodutível, smoke pós-deploy
  e plano de rollback documentado ANTES de subir. Usar em todo deploy para
  staging/produção, promoção de versão ou mudança de infra que afete o ambiente vivo.
  Gatilhos: deploy, release, subir para produção, staging, rollback, "colocar no ar",
  promover versão, janela de deploy.
---

# Release seguro — pre-flight → deploy → smoke → (rollback pronto)

Skill interna (origem: auditoria 07, gap "release/deploy"). Regra-mãe: **não existe
deploy sem plano de volta.**

## 1. Pre-flight (antes de qualquer botão)
- [ ] **Alvo exato nomeado:** qual serviço, qual ambiente, qual branch/commit. Alvo ambíguo = pare
      e pergunte.
- [ ] Testes verdes na revisão que vai subir (evidência real, não "devem passar").
- [ ] **Staging verde e reproduzível** — mesmo artefato/config que irá a prod.
- [ ] Migrations: aplicadas em staging, `migrate status` limpo; se houver DDL, o
      protocolo [`protocolo-ddl`](../protocolo-ddl/SKILL.md) já rodou (PAUSA se destrutiva).
- [ ] ⚠️ **Ordem schema × código:** se o push na branch principal já dispara deploy, o schema tem de
      precedê-lo. Armadilha clássica: duas quedas no mesmo dia por código novo sobre schema velho.
- [ ] Envs conferidos por **nome** (novo env documentado no `.env.example`; valor no cofre;
      **nenhum segredo novo no repo**).
- [ ] Changelog/nota de release curta: o que entra, o que muda de comportamento.
- [ ] Janela e responsável definidos (deploy sexta à noite = decisão consciente, não hábito).

## 2. Plano de rollback (escrito ANTES do deploy)
- [ ] Como voltar o app (redeploy da versão N-1 / toggle / feature flag).
- [ ] Como voltar o banco (migration reversa OU garantia de compatibilidade N-1 — código
      novo tolera schema velho e vice-versa durante a janela).
- [ ] Critério objetivo de acionamento ("se X falhar no smoke, rollback imediato").

## 3. Deploy
- [ ] Reprodutível pela esteira (CI/CD) — nunca "build da minha máquina".
- [ ] Ordem: banco (expand) → backend → frontend (quando acoplados).

## 4. Smoke pós-deploy (executar, cronometrado)
- [ ] **Contra o ambiente que você tocou.** Build verde não é smoke; `/health` 200 também não é
      smoke se a rota não exercita o que mudou (é assim que uma queda fica mascarada: o health
      respondia porque não passava pela parte quebrada).
- [ ] Health/rotas vitais respondem; login funciona; 1 fluxo crítico de ponta a ponta.
- [ ] Logs dos primeiros minutos sem erro novo; métricas básicas estáveis.
- [ ] Resultado registrado (PASS/FAIL + evidência) — FAIL ⇒ rollback pelo critério do §2.

## Anti-padrões (recusar)
Deploy com staging vermelho "porque é urgente" · migration destrutiva junto do deploy de
código · segredo passado por chat/commit · "depois eu escrevo o rollback".
