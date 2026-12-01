---
name: protocolo-ddl
description: >-
  Protocolo de migração segura de banco de dados — DDL, migrations, ALTER TABLE, RLS,
  índices, migração de dados. Usar SEMPRE antes de criar/editar uma migration ou rodar
  DDL em banco com dados (staging/prod). Gatilhos: migration, DDL, ALTER, DROP, schema,
  "db push", migrate, RLS, backfill, migração de dados, "mexer no banco".
---

# Protocolo DDL — migração segura de banco

Skill interna (origem: auditoria 07, gap "protocolo DDL/migração"). Regra-mãe: **toda
migration em banco com dado é evento crítico e reversível-por-plano**.

## 1. Antes de escrever
- [ ] `migrate status` limpo (sem drift) — nunca crie migration sobre drift.
- [ ] **Migrations versionadas SEMPRE**; **PROIBIDO** `db push`/`migrate dev` contra banco
      com dado (regra do ecossistema de origem — vale como default em qualquer projeto).
- [ ] Classifique: **aditiva** (coluna nova nullable, tabela nova, índice) × **destrutiva**
      (DROP/RENAME/NOT NULL em coluna cheia/mudança de tipo).

## 2. Destrutiva? → expand-contract + PAUSA
- Destrutiva NUNCA em um passo. Use **expand → migrate → contract**:
  1. *Expand:* cria a estrutura nova convivendo com a velha.
  2. *Migrate:* backfill **idempotente** (re-rodável), em lotes, com conferência
     antes/depois (counts/somas).
  3. *Contract:* remove a velha **só depois** do código não a usar mais (deploy separado).
- [ ] **⚠️ PAUSA — MIGRAÇÃO/DDL DE BANCO:** apresente ao humano ANTES de aplicar em
      staging/prod: DDL exato · tabelas/volume · risco · **rollback** · janela · backup.

## 3. Segurança e integridade
- [ ] RLS **nunca** desligada para "facilitar a migração"; policies recriadas se a tabela
      for recriada; `FORCE ROW LEVEL SECURITY` mantido.
- [ ] Índice em tabela grande: `CREATE INDEX CONCURRENTLY` (fora de transação).
- [ ] Cuidado com `NULL` em `UNIQUE` (NULLs não colidem — use `NULLS NOT DISTINCT`
      ou constraint parcial quando a regra exigir).
- [ ] Backup/PITR confirmado antes de destrutiva em prod.

## 4. Depois de aplicar
- [ ] `migrate status` ok no ambiente aplicado; drift 0.
- [ ] Conferência pós (counts/somas/spot-check) registrada no relatório.
- [ ] Relatório de migração no formato do agente `engenheiro-dados` (objetos, DDL, volume,
      rollback, verificação pré/pós).

## Anti-padrões (recusar)
`DROP` sem backup+aprovação · backfill não-idempotente · migration que mistura DDL e
backfill gigante numa transação só · "arrumo o schema direto no banco e depois gero a
migration".
