---
name: qa-financeiro
description: >-
  Checklist de QA para código que toca dinheiro — valores, saldos, comissões, cobrança,
  parcelas, borderô, estorno, extrato. Usar SEMPRE antes de aprovar um diff que cria ou
  altera cálculo financeiro, arredondamento, moeda, idempotência de pagamento ou schema
  que guarda valores. Gatilhos: valor, saldo, comissão, parcela, borderô, centavos,
  arredondamento, estorno, "QA financeiro", "toca dinheiro".
---

# QA Financeiro — checklist antes de aprovar diff que toca dinheiro

Skill interna do sistema de agentes (origem: auditoria 07 do mega-brain, gap "QA
financeiro"). Ao disparar, percorra **todos** os itens; qualquer ✗ = REPROVADO até corrigir.

## 1. Representação
- [ ] Dinheiro em **inteiro (centavos)** ou `Decimal` — **nunca** `float`/`double`.
- [ ] Moeda explícita quando há mais de uma; sem conversão implícita.
- [ ] **Arredondamento definido em UM lugar só** (função/util), com a regra documentada
      (half-even/half-up) — nunca `Math.round` espalhado.

## 2. Derivação e auditabilidade
- [ ] **Saldo/total é DERIVADO do extrato** (soma de lançamentos append-only) — nunca um
      campo mutável que se sobrescreve.
- [ ] Histórico **append-only**: correção entra como lançamento inverso (estorno), nunca
      UPDATE/DELETE do lançamento original.
- [ ] Toda mutação financeira gera trilha de auditoria (quem, quando, valor antes/depois).

## 3. Idempotência e concorrência
- [ ] Operação de crédito/débito tem **chave de idempotência** (constraint UNIQUE por
      referência) + tratamento do conflito (não duplica em retry/replay de webhook).
- [ ] Corrida testada: duas execuções simultâneas do mesmo evento → **um** lançamento.

## 4. Casos de teste mínimos (executar, não ler)
- [ ] Exemplo numérico **antes/depois** conferido à mão (ex.: 3 parcelas de R$ 33,34 +
      33,33 + 33,33 = R$ 100,00 — o centavo de resto tem dono definido).
- [ ] Zero, negativo, estorno de estorno, valor máximo plausível.
- [ ] Divisão/percentual: soma das partes == total (sem "sumir" centavo).
- [ ] Regressão sobre os cálculos existentes (o diff não mudou resultado antigo).

## 5. Fronteira
- [ ] Cálculo financeiro é **carve-out não-preguiçoso**: padrão **completo**, nunca o mínimo.
      Ser enxuto em código não afrouxa precisão de valor.
- [ ] Valor vindo de fora (API/planilha/form) validado na borda (tipo, sinal, limites).
- [ ] Motor financeiro crítico de produção **não foi tocado** sem PAUSA/aprovação humana
      (regra do projeto — ex.: `commission.py`/`bordero.py` no ecossistema de origem).

## Output
Reporte item a item (✓/✗/N-A) + o exemplo numérico usado. ✗ → devolver ao agente dono
com o caso que quebra.
