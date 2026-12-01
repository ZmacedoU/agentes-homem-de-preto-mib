<p align="center">
  <img src="assets/capa.jpg" alt="MIB — Men in Black" width="380">
</p>

<h1 align="center">Agentes Homem de Preto — MIB</h1>

<p align="center">
  <b>O harness que eu uso todo dia para desenvolver com IA.</b><br>
  Um orquestrador, um time de especialistas, uma frota de skills e um jeito de trabalhar que não esquece o que aprendeu.
</p>

<p align="center">
  <img alt="Claude Code" src="https://img.shields.io/badge/feito%20para-Claude%20Code-000?style=flat-square">
  <img alt="Agentes" src="https://img.shields.io/badge/agentes-15-000?style=flat-square">
  <img alt="Skills" src="https://img.shields.io/badge/skills-23-000?style=flat-square">
  <img alt="Licença" src="https://img.shields.io/badge/licen%C3%A7a-MIT-000?style=flat-square">
  <img alt="Node" src="https://img.shields.io/badge/node-%E2%89%A518-000?style=flat-square">
</p>

---

> *"Eu não sei o que você viu, mas eu sei o que o time de agentes vai entregar."*
> Ninguém disse isso no filme. Mas a ideia é essa: você chega com um pedido bagunçado, o terno preto organiza, delega, confere e apaga a bagunça da memória.

## Quem sou eu (e por que este repo existe)

Oi, eu sou o **Leonardo Macedo**, **Engenheiro de Software Sênior** na [Full Sales System](https://www.linkedin.com/in/leonardo-mcd/), em São Paulo.

Este é um dos meus primeiros repositórios públicos, então vou me apresentar direito antes de falar do código.

**Em números (os de verdade):**

| | |
|---|---|
| 💻 Engenharia de software | **+4 anos na área**. Engenheiro de software com ampla experiência e tempo de mercado, entregando produto para cliente real: **sistemas financeiros complexos**, **CRMs**, plataformas web, apps mobile e automações |
| 🤖 IA no fluxo de trabalho | **+4 anos**. Uso, quebro, ajusto e ensino. Sou expert nisso |
| 🎓 Formação | Uninove |
| 🧭 Antes do código | +3 anos em vendas e atendimento, o que me deixou com um vício bom: eu começo pelo problema de negócio, não pela tecnologia |
| 🎤 Palestra | Falei na Full Sales sobre desenvolvimento e IA para clientes *high ticket* |
| 🧑‍🏫 Especialista de Software e IA | Tutorias estratégicas com empresários (Super Funcionários, 2026) |

**Stack do dia a dia:** C# .NET, Node.js, TypeScript, React, Flutter (Dart), Java/Spring Boot, PostgreSQL, MySQL, Supabase, Firebase, AWS (S3, EC2), Docker, CI/CD.

### Projetos que eu mais gosto de mostrar

- **Ártemis Fitness** — app nativo em Flutter + Firebase (Auth, Firestore, Messaging, Crashlytics) com mídia no AWS S3, publicado nas lojas. Migrei permissões genéricas para as granulares do Android 13+ (Scoped Storage) e passei pela revisão do Google Play.
- **Pro Quality — laudos com validade jurídica** — emissão de laudos com **assinatura digital ICP-Brasil** e validador online por **QR Code** contra fraude, mais o portal web da empresa.
- **HermesBot (BWApp)** — aplicação desktop (Electron + React 18 + TypeScript + Tailwind + Node/Express + Baileys + PostgreSQL/Prisma) que gerencia várias sessões de WhatsApp ligadas ao banco, com orquestração visual de fluxos. Feito em dupla com Henrique Abduch.
- **Plataforma web de coaching fitness** — onboarding, pagamentos e atendimento integrados. Ela virou o app do Ártemis.
- **[Payment API](https://github.com/ZmacedoU/projeto-Payment-API)** — Spring Boot + Stripe, arquitetura em camadas, `GlobalExceptionHandler`, Swagger/OpenAPI e Actuator.

📎 [LinkedIn](https://www.linkedin.com/in/leonardo-mcd/) · [GitHub](https://github.com/ZmacedoU)

---

## O que é o MIB

**MIB** é o nome que dei ao meu sistema de agentes para o [Claude Code](https://claude.com/claude-code). Os "Homens de Preto" são subagentes especializados, comandados por um **orquestrador** que age como arquiteto-chefe e tech lead.

Eu o uso como meu **harness pessoal de desenvolvimento**, em todos os projetos. Ele nasceu de uma dor simples: um agente único, com um prompt gigante, vira generalista, esquece o contexto e "termina" sem provar nada. Então separei papéis, criei regras de entrega e deixei o sistema registrar o que aprende.

O que ele faz de diferente:

1. **Entende pedido falado.** A skill `semantic-briefing` pega um ditado confuso (Wispr, fluxo de consciência, ordem trocada, correção no meio) e destila num briefing estruturado, sem perder detalhe.
2. **Decide quem faz o quê.** O orquestrador classifica o risco, decompõe em tarefas, escolhe o especialista e manda com um briefing cirúrgico: arquivo, linha, o que **não** tocar e critério de pronto.
3. **Paralelo para ler, single-thread para escrever.** Várias lentes podem *revisar* ao mesmo tempo. Quem *escreve* é um dono só. Isso evita dois agentes editando o mesmo arquivo.
4. **Nada fica "pronto" sem prova.** O fechamento passa por auto-revisão, depois `qa-qualidade` (desenha a matriz de teste) e depois `qa-deterministico` (executa e devolve PASS/FAIL com evidência).
5. **Tem memória.** A skill `memoria-viva` registra decisões, aprendizados e preferências do projeto ao fim de cada missão. Na próxima sessão, ninguém começa do zero.
6. **Cuida da cota.** Cascata de modelo × esforço por papel: o `scout` (Haiku) lê e inventaria barato, o Opus fica com decisão crítica e gates, o Sonnet com rotina e síntese.

### O time

| Agente | Papel | Modelo |
|---|---|---|
| 🕶️ `orquestrador` | Arquiteto-chefe e tech lead. Entra primeiro em tudo que não é trivial | Opus |
| 🔎 `scout` | Batedor read-only. Acha, lista, inventaria. O mais barato da frota | Haiku |
| 🧩 `analista-produto` | Traduz requisito ambíguo em tarefa com critério de aceite | Opus |
| ⚙️ `arquiteto-backend` | Serviços, contratos de API e motores de domínio (transação, idempotência, concorrência) | Opus |
| 🗄️ `engenheiro-dados` | Único que mexe em schema, migration e RLS | Opus |
| 🎨 `engenheiro-frontend` | UI premium, motion, acessibilidade, 3D | Opus |
| 🖌️ `design-system` | Marca → tokens, tema, componentes base, WCAG | Sonnet |
| 🧠 `engenheiro-ia` | LLM, RAG, guardrails anti-alucinação, controle de custo | Opus |
| 🔌 `engenheiro-integracoes` | Webhooks, automação, mensageria, e-mail, assinatura digital | Opus |
| 🚀 `engenheiro-plataforma` | CI/CD, containers, deploy, rollback, observabilidade | Sonnet |
| 🔐 `engenheiro-seguranca-sso` | SSO/OIDC, RBAC, multi-tenant, OWASP, LGPD | Opus |
| 🧪 `qa-qualidade` | Monta a matriz de teste e procura onde a feature quebra | Opus |
| ✅ `qa-deterministico` | O carimbo: executa o DoD e devolve PASS/FAIL com evidência | Opus |
| 📝 `documentador` | README, ADR, changelog, runbook (framework Diátaxis) | Sonnet |
| 📊 `token-controller` | Mede consumo, calibra a cascata, audita skills | Sonnet |

Os modelos estão no frontmatter de cada agente. Troque como preferir.

### As skills (23: 17 próprias + a família ponytail)

| Grupo | Skills |
|---|---|
| **Comando e coordenação** | `semantic-briefing` · `handoff-destilado` · `loop-controller` · `agent-team` · `memoria-viva` |
| **Qualidade e prova** | `gate-deterministico` · `stop-hook-gate` · `tdd` · `debugging-sistematico` · `qa-financeiro` |
| **Entrega** | `release-checklist` · `protocolo-ddl` · `portainer-swarm-deploy` |
| **Economia de tokens** | `token-economy` (cascata modelo × esforço, orçamento de contexto, cache) · `rtk-token-killer` (comprime saída de comando) · agente `token-controller` (mede e calibra) |
| **Escopo mínimo** | `ponytail` · `ponytail-review` · `ponytail-audit` · `ponytail-debt` · `ponytail-gain` · `ponytail-help` (de terceiros, MIT, veja abaixo) |
| **Docs e design** | `docs-diataxis` · `roteador-design` |

A `roteador-design` merece um parágrafo: quando você pede uma tela, ela escolhe **uma** skill de design primária (e no máximo uma secundária) entre as de terceiros, para elas não brigarem entre si. A regra é: briefing do projeto > marca e tokens > gosto da skill.

---

## Instalação

Precisa de **Node 18+** e do **Claude Code**.

```bash
git clone https://github.com/ZmacedoU/agentes-homem-de-preto-mib.git
cd agentes-homem-de-preto-mib
node install.mjs
```

Ou direto, sem clonar:

```bash
npx github:ZmacedoU/agentes-homem-de-preto-mib
```

Isso instala **globalmente** em `~/.claude` (agentes, comando `/orq` e skills) e baixa as skills de design de terceiros dos repositórios originais. Depois, em qualquer projeto:

```
/orq preciso de um módulo de cobrança recorrente com retry e idempotência
```

### Opções

```bash
node install.mjs --project .                 # instala só no projeto atual (./.claude)
node install.mjs --project . --name "Meu App" \
                 --set STACK_BACK="NestJS + TypeScript" --set STACK_FRONT="Next.js"
node install.mjs --sem-terceiros             # não baixa as skills de design de terceiros
node install.mjs --dry-run                   # mostra o que faria, sem escrever nada
node install.mjs --force                     # sobrescreve (guarda backup antes)
node install.mjs --desinstalar               # remove só o que este pacote instalou
```

- O instalador **não sobrescreve** nada seu sem `--force` e, com `--force`, faz backup em `.mib-backup-<data>/`.
- Os agentes usam placeholders `{{PROJETO}}`, `{{STACK_BACK}}` etc. Em modo projeto, `--name` e `--set` preenchem o que você passar. O resto, você completa no bloco **⚙️ Contexto do projeto** do `orquestrador`. Um agente novo nasce de [`docs/TEMPLATE-AGENTE.md`](docs/TEMPLATE-AGENTE.md).
- Dica: um agente de projeto (`./.claude/agents/`) **sombreia** o global de mesmo nome. É assim que você customiza por repositório sem mexer no global.

### Skills de terceiros

Salvo a exceção do ponytail logo abaixo, eu não redistribuo código alheio. O instalador baixa cada uma da fonte original, e a licença e a autoria continuam delas:

| Fonte | O que traz |
|---|---|
| [`emilkowalski/skills`](https://github.com/emilkowalski/skills) | Motion, polish e craft de interface |
| [`pbakaus/impeccable`](https://github.com/pbakaus/impeccable) | Design, crítica e auditoria de UI |
| [`Leonxlnx/taste-skill`](https://github.com/Leonxlnx/taste-skill) | Direção visual anti-slop |
| [`blader/humanizer`](https://github.com/blader/humanizer) | Texto sem cara de IA |

Sem elas o MIB funciona, só que o `roteador-design` fica sem o que rotear.

**Exceção, com a licença junto:** a família [`ponytail`](https://github.com/DietrichGebert/ponytail) de Dietrich Gebert (MIT, v. de 22/11/2026) vem **dentro** do repo, em `skills/ponytail*`, porque o orquestrador e a `token-economy` dependem dela (a "escada da preguiça" que poda escopo antes de gastar tokens). Só os `SKILL.md` foram incluídos, sem hooks nem scripts. A licença original está em [`THIRD-PARTY/ponytail/LICENSE`](THIRD-PARTY/ponytail/LICENSE).

---

## Como o trabalho flui

```
 pedido (digitado ou ditado)
        │
        ▼
 semantic-briefing ──► briefing estruturado (intenção, escopo, restrições, dúvidas)
        │
        ▼
 orquestrador ── classifica risco ── decompõe em ondas ── escolhe a forma:
        │            agente único · loop (L0–L4) · agent-team (só para ler/revisar)
        ▼
 especialistas (escrita single-thread)  ◄──  scouts (leitura barata em paralelo)
        │
        ▼
 auto-revisão ─► qa-qualidade ─► qa-deterministico  (PASS/FAIL com evidência)
        │
        ▼
 memoria-viva: decisão · aprendizado · preferência · status  ──► próxima sessão já sabe
```

Quer entender a fundo? Leia nesta ordem:

1. [`docs/04-GUIA-ORQUESTRADOR-GENERICO.md`](docs/04-GUIA-ORQUESTRADOR-GENERICO.md) — o orquestrador e o que muda ao instalar num projeto
2. [`docs/09-PROTOCOLO-HANDOFF-E-GATES.md`](docs/09-PROTOCOLO-HANDOFF-E-GATES.md) — como os agentes passam trabalho e como o gate fecha
3. [`docs/10-LOOPS-E-AGENT-TEAMS.md`](docs/10-LOOPS-E-AGENT-TEAMS.md) — quando usar loop, quando usar team, quando não usar nenhum
4. [`docs/08-CASCATA-MODEL-EFFORT-TELEMETRIA.md`](docs/08-CASCATA-MODEL-EFFORT-TELEMETRIA.md) — modelo × esforço por papel e como medir
5. [`docs/11-MEMORIA-VIVA-PROJECT-BRAIN.md`](docs/11-MEMORIA-VIVA-PROJECT-BRAIN.md) — o brain do projeto

## Estrutura

```
agents/      15 subagentes (frontmatter + prompt)
commands/    /orq — fala direto com o orquestrador
skills/      17 skills próprias + 6 do ponytail (MIT)
templates/   brain-entry, loop-spec, mission-brief, team-*
docs/        guias numerados + template de agente
install.mjs  instalador (zero dependências)
```

## Honestidade técnica

- Isto é um **harness pessoal**, refinado em uso real, não um framework com garantia. Sai do jeito que eu trabalho: opinativo.
- Os agentes assumem Claude Code com subagentes e skills. Em outro cliente, é preciso adaptar.
- Leia o prompt de um agente antes de instalar. Ele roda com as ferramentas que o frontmatter liberar.
- As regras de segurança do orquestrador (o que ele nunca faz sozinho) estão no arquivo dele, e você deve ajustá-las ao seu risco.

## Contribuindo

Issue e PR são bem-vindos, principalmente: agente que errou o roteamento, skill com gatilho ruim, placeholder que ficou sem explicação. Se for propor um agente novo, parta do template em [`docs/TEMPLATE-AGENTE.md`](docs/TEMPLATE-AGENTE.md).

## Licença e créditos

[MIT](LICENSE) © 2026 Leonardo Macedo. As skills de terceiros mantêm suas próprias licenças (ponytail: MIT © 2026 DietrichGebert).

*"Men in Black" e "MIB" são marcas de seus respectivos titulares. Este projeto é independente, sem qualquer vínculo ou endosso, e usa o nome e a imagem de capa como homenagem bem-humorada.*

<p align="center"><sub>Feito em São Paulo, com café, terno preto imaginário e subagentes demais. 🕶️</sub></p>
