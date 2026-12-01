---
name: portainer-swarm-deploy
description: >-
  Deploy idempotente de serviços Docker Swarm via API do Portainer (build remoto
  + service update), sem precisar de SSH no nó. Usar quando o projeto tem
  deploy numa VPS gerenciada por Portainer e o operador só tem acesso via
  Portainer (não SSH), ou quando se quer padronizar deploy através da API em
  vez de comandos manuais na UI. Antes de disparar, checa sozinha o status do
  GitHub (githubstatus.com) e rotaciona automaticamente entre GitHub Actions e
  execução local conforme a saúde do serviço, sem perguntar qual rota usar —
  mas sem nunca pular a checagem de diff sensível/PAUSA, só relocando ela.
  Cobre: build remoto via Docker Engine API, troca de imagem por service
  update com spec completa, prova de recriação de task (evita "deploy
  fantasma"), rollback automático, normalização de digest, roteamento
  automático GitHub×local, e o padrão de allowlist mínimo pro Claude Code.
  Gatilhos: deploy Portainer, Docker Swarm sem SSH, docker service update,
  VPS compartilhada, deploy fantasma, no-op silencioso, GitHub instável,
  github status.
---

<!--
  Procedência: destilado de uma missão real de padronização de CI/CD (2026-08). Três projetos, quatro rodadas de QA cada um em pelo menos um
  caso. Cada regra abaixo existe porque uma versão mais simples dela já
  falhou de um jeito específico e verificado — não é precaução genérica.
-->

# Deploy Docker Swarm via API do Portainer

Para quando o operador (humano ou agente) só tem login/token do **Portainer**,
não SSH no nó da VPS. Constrói a imagem remotamente via API do Docker
(proxiada pelo Portainer) e troca o serviço via `service update` — nunca via
`docker stack deploy`, que não se aplica aqui (muitos serviços em produção
real nunca foram registrados como "stack" formal no Portainer, só existem
como serviços Swarm crus).

## Quando usar

- A VPS/Swarm é gerenciada por Portainer e você não tem (ou não deveria usar)
  SSH direto no nó.
- Quer trocar comandos manuais na UI do Portainer por um script idempotente
  + workflow de CI, sem introduzir superfície de automação insegura.
- A VPS é **compartilhada** com terceiros (outros clientes/negócios no mesmo
  Swarm) — os guardrails de escopo abaixo existem principalmente por isso.

## Roteamento automático: GitHub Actions × fallback local

Antes de disparar qualquer deploy através desta skill, **cheque a saúde real do
GitHub primeiro** e escolha a rota sozinho — não pergunte ao usuário qual
caminho usar, decida pelo status:

```bash
check_github_health() {
  curl -fsS --max-time 10 https://www.githubstatus.com/api/v2/components.json 2>/dev/null \
    | jq -r '.components[] | select(.name=="Actions" or .name=="API Requests") | "\(.name)=\(.status)"'
}
```

- **Se as duas linhas voltarem `operational`**: rota normal — `gh workflow run
  deploy.yml --repo <org>/<repo> -f git_ref=<ref> -f
  confirmo_pausa_seguida=<sim|nao>`, acompanhar com `gh run watch`. O
  preflight do workflow já cuida da checagem de diff sensível — nada extra a
  fazer aqui.
- **Se qualquer uma vier `degraded_performance`/`partial_outage`/
  `major_outage`, ou a consulta falhar/expirar (timeout, erro de rede)**:
  trate como instabilidade e rotacione para o fallback local automaticamente
  — sem perguntar, sem esperar confirmação pra ISSO especificamente.

**O que NÃO muda ao rotacionar — isto é a parte que importa:** o fallback
local só pode rodar o deploy de verdade **depois** de fazer, ele mesmo, a
mesma checagem de diff sensível que o `preflight` do GitHub faria. GitHub
instável não é motivo pra pular a checagem — é só motivo pra ela rodar em
outro lugar. Procedimento (automatizável, mas o RESULTADO decide se para ou
segue):

1. Descobrir a imagem/tag atualmente rodando no serviço-alvo (mesmo `GET`
   via API do Portainer que o preflight faria).
2. Extrair o SHA da tag (se parseável) e rodar `git diff
   <sha-atual>..<ref-alvo> --name-only`.
3. Comparar contra a lista de arquivos sensíveis **deste projeto**
   (definida no `CLAUDE.md`/config dele — não é universal, confira antes).
4. **Sem baseline parseável** (primeiro deploy, tag flutuante tipo
   `:staging`): trate como sensível por padrão, mesma regra do preflight.
5. **Diff limpo e com baseline**: pode prosseguir automaticamente com
   `bash scripts/deploy.sh <ref>`, sem interromper o usuário.
6. **Diff sensível (ou sem baseline) E sem uma aprovação humana já dada pra
   essa mudança especificamente nesta conversa**: PARE. Reporte exatamente
   quais arquivos e peça confirmação explícita antes de continuar — do
   mesmo jeito que `confirmo_pausa_seguida` exigiria no GitHub. Isto não é
   negociável pela instabilidade do GitHub.

**Depois de qualquer deploy pela rota local, avise isso explicitamente** —
nunca deixe implícito. Algo como: *"Deploy feito localmente (não via GitHub
Actions) devido a instabilidade detectada em \<componente\> em
githubstatus.com — resultado: \<sucesso/rollback\>, build \<sha\>."* Isso
mantém o mesmo nível de auditoria que um run do GitHub Actions deixaria no
histórico, só que registrado na conversa em vez de num log de CI.

## Pré-requisitos e escopo do token

- `PORTAINER_URL`, `PORTAINER_API_TOKEN`, `PORTAINER_ENDPOINT_ID` como
  secrets nomeados (nunca hardcoded, nunca em log).
- **O token de API do Portainer alcança o proxy do Docker Engine inteiro do
  endpoint** — não só o serviço alvo. Antes de guardar como secret de longo
  prazo, prefira um usuário Portainer com permissão restrita ao(s)
  recurso(s) do projeto, em vez de reusar um login de admin (principalmente
  se esse login pertence a outra pessoa/negócio na mesma infra
  compartilhada). Se usar um token de admin mesmo assim, isso precisa ser
  uma decisão consciente e registrada — não um padrão default.

## O núcleo do padrão (4 passos)

1. **GET a spec completa do serviço** (`/api/endpoints/{id}/docker/services/{name}`)
   antes de qualquer mudança. Guarda `Version.Index` e a `ContainerSpec.Image`
   atual — isso é a base do rollback.
2. **Build remoto**: empacota o código (`git archive --format=tar <ref>`) e
   `POST` no endpoint de build da API do Docker com o tarball como corpo.
   Sem registry externo necessário.
3. **Patch mínimo + POST da spec inteira**: usa `jq` pra alterar SÓ o campo
   `Image` (e o `ForceUpdate`, ver abaixo) na spec já lida — nunca reconstrua
   a spec do zero. Reconstruir do zero arrisca apagar env vars, labels
   Traefik, mounts ou redes ajustados manualmente em algum incidente
   anterior, sem ninguém perceber até o próximo deploy "reverter" isso em
   silêncio. `POST` com `?version=<Version.Index do GET>` (o Swarm rejeita
   se o índice não bater — é otimista locking, não ignore o erro).
4. **Verificação por recriação, não por presença.** Ver seção seguinte —
   é a parte que mais falhou em produção.

## A lição mais cara: prove recriação, não presença

**Erro comum:** checar se existe uma task rodando com a imagem alvo e
declarar sucesso. Isso é insuficiente e já causou "deploy fantasma" — o
serviço reporta saudável, mas é o código **antigo** que está no ar,
porque o Swarm decidiu não recriar a task (spec byte-idêntica não gera
rollout novo).

**Duas causas raiz distintas, mesmo sintoma:**

- **`Version.Index` NÃO é sinal de "spec mudou".** No swarmkit, esse índice
  incrementa em toda escrita aceita pelo raft — inclusive uma escrita
  spec-idêntica. Comparar índice antes/depois pra decidir se força
  recriação é falho por construção (vai achar "mudou" quase sempre,
  pulando o ForceUpdate exatamente quando ele seria necessário).
- **Tag "única por commit" não é imutável na prática** se a imagem é
  rebuildada a cada run — redisparar o mesmo commit gera o mesmo conteúdo
  sob a mesma tag, o Swarm não recria, e uma checagem de "a task com essa
  tag existe" casa a task **antiga**.

**O padrão correto:** capturar os `CreatedAt`/IDs das tasks do serviço
**antes** do update, e depois exigir uma task **nova** (`CreatedAt` mais
recente que o máximo do conjunto anterior) — nunca só "existe uma task com
a imagem certa". Sempre force um `ForceUpdate` incremental
(`.Spec.TaskTemplate.ForceUpdate = (valor atual // 0) + 1`) como parte do
update — é a tradução, em API, do `docker service update --force` da CLI.
Sem isso, um redeploy do mesmo conteúdo é um no-op silencioso.

## A armadilha do digest (afeta comparação de imagem em 2 lugares, não 1)

Se o Swarm devolver a imagem da task já resolvida com digest
(`app:tag@sha256:...`), uma comparação exata de string
(`imagem_alvo == imagem_atual`) nunca casa — e isso quebra **tanto** a
detecção de "já deployado" **quanto** a comparação usada no rollback.
Normalize (`${img%%@*}`) **nos dois lados de toda comparação de imagem**,
não só no lado que você testou primeiro. Se essa comparação também
alimenta algum gate de segurança/aprovação (ex.: diff de arquivos
sensíveis antes de aplicar), um digest não-normalizado pode fazer esse
gate parar de funcionar de verdade e virar só um carimbo automático —
pior que falhar ruidosamente.

## Rollback

- Capture a imagem/spec atual **antes** de mudar (passo 1 acima) — nunca
  "adivinhe" o estado anterior.
- Reverter = o mesmo mecanismo de update (GET spec atual → patch campo
  Image pra versão anterior → POST versão completa), nunca um comando
  diferente ad-hoc.
- Rollback que falha precisa cair num alarme **específico e inconfundível**
  ("INTERVENÇÃO MANUAL IMEDIATA"), não num `exit 1` genérico que se parece
  com qualquer outra falha de rotina.
- Rollback bem-sucedido não pode disparar o mesmo alarme por engano —
  teste explicitamente o caminho "rollback funcionou" sob as mesmas
  condições de comparação de imagem (ver armadilha do digest acima).

## Healthcheck — a causa raiz por trás de tudo isso

Se o endpoint de saúde do serviço é cego a versão (`{"status":"ok"}` fixo),
**toda** verificação de deploy vira heurística sobre tasks/tags/índices —
e cada heurística falha por um ângulo diferente. A correção definitiva,
quando o projeto permite mexer no código da aplicação: expor o SHA do
build no healthcheck (`{"status":"ok","build":"<sha>"}`, injetado via
`ARG`/`ENV` no Dockerfile a partir do build) e o smoke test **assertar**
esse valor, não só o código HTTP. Isso substitui heurística por prova.
Se o endpoint atual já faz match de corpo estrito em algum lugar (ex.
Traefik healthcheck fazendo regex no corpo), confirme que adicionar um
campo novo não quebra esse consumidor antes de aplicar.

Se mexer no endpoint de saúde não for possível agora (arquivo sensível,
sem aprovação, etc.), a verificação por recriação de task (seção acima)
é o fallback — mais frágil, mas funcional.

## Allowlist mínimo (`.claude/settings.local.json`)

- **Nunca** `Bash(gh workflow run deploy.yml ... *)` com curinga de sufixo
  — isso pré-aprova QUALQUER argumento adicional, incluindo flags que
  auto-confirmam gates de segurança do próprio workflow (ex. um input tipo
  `confirmo_pausa=sim`). O espaço antes do `*` faz curinga de sufixo, é
  equivalente a `:*` — não é decorativo.
- Prefira liberar só comandos de **leitura** (`gh run list/view/watch`,
  `curl` em paths exatos de healthcheck) e deixar o disparo real
  (`gh workflow run`) exigindo aprovação manual — é o ponto onde um
  humano decide "sim, agora" antes de produção mudar.
- Path da API do Portainer: nunca curinga (`.../stacks/*`) — o Portainer
  aceita `DELETE` na mesma família de rotas. Liberar só os paths GET
  específicos que o script realmente usa, se liberar algo.
- Nada de `sudo *`, `rm -rf *`, `docker system/container prune`, ou
  qualquer comando que não esteja explicitamente escopado ao
  serviço/stack do projeto — a VPS pode ter dezenas de outros
  clientes/serviços no mesmo host.

## Disciplina de secret (lição prática, não só princípio)

- Nunca um valor de secret como argumento literal de linha de comando —
  fica no histórico do shell e no log de quem executa.
- Ao gravar um valor simples (URL, ID) num arquivo temporário pra depois
  usar via pipe/`--body-file`: **cuidado com encoding**. `Set-Content
  -Encoding utf8` no Windows PowerShell 5.1 adiciona um BOM (3 bytes) no
  início do arquivo por padrão — isso corrompe URLs/tokens de forma que
  só aparece no consumo real (`curl` rejeitando a URL, por exemplo), não
  na hora de gravar. Use
  `[System.IO.File]::WriteAllText($f, $valor, (New-Object
  System.Text.UTF8Encoding($false)))` e confira que o tamanho do arquivo
  em bytes bate exatamente com `$valor.Length` antes de usar.
- Pipe direto de string literal (`"valor" | comando`) no PowerShell
  adiciona uma quebra de linha ao final — mesmo problema, mesma correção
  (arquivo com encoding explícito, sem newline, verificado por tamanho).
- Nunca use a saída de `gh secret list` (nomes/datas) como prova de que o
  *valor* está correto — só prova que existe. Se o consumo falhar de um
  jeito que sugere valor malformado, recadastre com a técnica acima antes
  de suspeitar do resto do sistema.

## Gate para mudanças sensíveis (padrão PAUSA)

Se o deploy pode tocar schema de banco, motor financeiro, ou qualquer
arquivo marcado como sensível no `CLAUDE.md` do projeto: o preflight do
workflow deve comparar o diff desde o último deploy conhecido contra essa
lista de arquivos, e **bloquear** (exigir confirmação explícita nomeada,
tipo `confirmo_pausa_seguida=sim`) se houver match. A fonte da baseline
("o que está rodando agora") deve vir de uma consulta viva (API do
Portainer), nunca de um arquivo que dependa de um mecanismo de acesso que
pode não existir (ex. SSH). E cuidado com fail-open: qualquer `|| true`
num comando que alimenta esse diff pode fazer o gate financeiro passar
despercebido — trate falha na leitura da baseline como "sem baseline,
trate como sensível por padrão", nunca como "sem baseline, libera geral".

## Mecânica do fallback local

O `deploy.sh` não tem nenhuma dependência de GitHub Actions em si — é bash
puro (`curl`/`jq`/`git`), pensado pra rodar dentro de um runner, mas roda
igual numa máquina local com Git Bash/WSL, contanto que alcance a API do
Portainer e o endpoint de healthcheck público. A decisão de quando usar
isso, e a checagem de segurança obrigatória antes de usar, estão na seção
"Roteamento automático" acima — não pule direto pra cá.

```bash
export PORTAINER_URL="https://<host>:<porta>"
export PORTAINER_API_TOKEN="<token>"
export PORTAINER_ENDPOINT_ID="<id>"
bash scripts/deploy.sh [ref]
```

Se `jq`/`gh` não estiverem no PATH da máquina local (comum em Windows),
instale via `winget install jqlang.jq` / `winget install GitHub.cli` — e
lembre que o PATH só atualiza em processos novos; exporte o caminho
completo do binário na mesma chamada se precisar usar na hora.

Registre o resultado (sucesso/rollback, build SHA, e se rodou local por
instabilidade) no brain/ADR do projeto quando houver uma janela pra
commitar — é o que substitui o log do GitHub Actions como evidência.

## Armazenamento local persistente (qualquer sessão usa, sem re-perguntar)

Problema real que isso resolve: o fallback local (seção acima) precisa do
valor de verdade das credenciais como env var — mas uma sessão nova do
Claude Code não tem memória da anterior, então sem isso, toda sessão nova
teria que pedir o token de novo (voltar pra uma conversa específica, colar
no chat de novo, etc.) — o que derrota o propósito de uma skill portátil.

**Solução: guardar localmente, criptografado, amarrado ao usuário+máquina
(DPAPI do Windows) — não à sessão de conversa.** Qualquer processo rodando
como o mesmo usuário Windows, nesta mesma máquina, consegue decifrar; um
arquivo copiado pra outra máquina ou lido por outro usuário, não. O valor
nunca precisa aparecer impresso em nenhuma chamada de ferramenta pra ser
lido de volta — só pra ser gravado da primeira vez.

**Gravar (uma vez só, por credencial/projeto):**
```powershell
$dir = "$env:USERPROFILE\.claude\secrets"
New-Item -ItemType Directory -Force -Path $dir | Out-Null
$secure = ConvertTo-SecureString "<valor-do-token>" -AsPlainText -Force
ConvertFrom-SecureString $secure | Set-Content -Path "$dir\<nome-alvo>.token" -NoNewline
# valores NAO sensiveis (URL, endpoint ID, stack ID) podem ficar em texto
# claro num arquivo de config ao lado, nao precisam de DPAPI:
@{ PORTAINER_URL="https://<host>:<porta>"; PORTAINER_ENDPOINT_ID="<id>" } `
  | ConvertTo-Json | Set-Content -Path "$dir\<nome-alvo>.config.json"
```

**Ler de volta (qualquer sessão, a partir daqui em diante):**
```powershell
$dir = "$env:USERPROFILE\.claude\secrets"
$secure = Get-Content "$dir\<nome-alvo>.token" -Raw | ConvertTo-SecureString
$env:PORTAINER_API_TOKEN = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
  [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure))
$cfg = Get-Content "$dir\<nome-alvo>.config.json" -Raw | ConvertFrom-Json
$env:PORTAINER_URL = $cfg.PORTAINER_URL
$env:PORTAINER_ENDPOINT_ID = $cfg.PORTAINER_ENDPOINT_ID
bash scripts/deploy.sh [ref]
```

**Ao invocar esta skill numa sessão nova para um deploy que já foi
configurado antes:** cheque primeiro se `$env:USERPROFILE\.claude\secrets\<nome-alvo>.token`
existe. Se sim, use direto (comando de leitura acima) — não peça o valor
ao usuário de novo. Se não existir, é a primeira vez nesta máquina para
esse alvo — mas **antes de pedir o token ao usuário**, veja a seção
seguinte: pode já haver uma credencial padrão para essa mesma VPS.

`<nome-alvo>` deve identificar projeto+ambiente (ex.: `meuapp-prod`,
`outroapp-prod`) — nunca reutilize o nome entre projetos diferentes
que apontam para VPS/tokens **distintos**, para que revogar/rotacionar um
não afete o outro por engano. Quando o valor é intencionalmente o mesmo
(mesma VPS compartilhada — ver seção seguinte), a reutilização é o ponto,
não um risco.

### Credencial padrão por VPS (projeto novo na mesma VPS não pede nada)

O token do Portainer é escopado ao **endpoint/VPS inteiro**, não a um
projeto — então se dois projetos já compartilham a mesma VPS, forçar cada
um a guardar sua própria cópia do mesmo valor só multiplica risco de
rotação sem ganhar isolamento de verdade (rotacionar o token do operador, por
exemplo, exigiria lembrar de atualizar N arquivos em vez de 1). Por isso,
além dos arquivos por `<nome-alvo>`, existe **um arquivo padrão por VPS**,
não amarrado a projeto nenhum:

```
%USERPROFILE%\.claude\secrets\portainer-default.token         (DPAPI)
%USERPROFILE%\.claude\secrets\portainer-default.config.json   (PORTAINER_URL, PORTAINER_ENDPOINT_ID)
```

**Ao configurar um projeto que AINDA não tem `<nome-alvo>.token`** (primeiro
deploy deste projeto nesta máquina), a ordem de checagem é:

1. `<nome-alvo>.token` existe → usa direto (caso já coberto acima).
2. Não existe, mas `portainer-default.token` existe **e** o `PORTAINER_URL`
   do `portainer-default.config.json` bate com a VPS deste projeto
   (confirme contra o playbook/infra do projeto, ou pergunte objetivamente
   "é a mesma VPS de `<outro-projeto-já-plugado>`?" se não houver como
   confirmar sozinho) → **use a credencial padrão direto, sem pedir token
   nenhum ao usuário.** O único dado que falta é específico do projeto e
   não é segredo — o **nome do serviço Swarm** (`docker service ls` via API,
   ou o nome do stack se houver) — descubra isso lendo o projeto/perguntando
   objetivamente, nunca inventando. Depois de descobrir, grave um
   `<nome-alvo>.config.json` novo (mesmo `PORTAINER_URL`/`PORTAINER_ENDPOINT_ID`
   do padrão) e aponte a leitura de `PORTAINER_API_TOKEN` para
   `portainer-default.token` em vez de duplicar o valor num
   `<nome-alvo>.token` novo — menos cópias do mesmo segredo espalhadas.
3. Nem `<nome-alvo>.token` nem `portainer-default.token` existem (VPS
   genuinamente nova, ou é a primeiríssima vez que esta skill roda nesta
   máquina) → aí sim é a única situação real que pede o token ao usuário
   (Passo 4 do onboarding abaixo). Depois de gravado, decida se ele também
   deve virar o novo `portainer-default` desta máquina (se for a VPS que a
   maioria dos projetos vai usar) ou só um `<nome-alvo>` isolado (se for uma
   VPS de um único projeto/cliente, sem motivo pra virar padrão implícito).

**Isto é a exceção "decisão consciente e registrada" citada em
"Pré-requisitos e escopo do token" acima, não uma contradição dela** — o
uso de um token de escopo amplo como padrão implícito entre projetos foi
uma escolha explícita do operador desta VPS (não um comportamento
assumido por padrão da skill para VPS que ele não confirmou compartilhar).

## Antes do primeiro disparo real num projeto novo

Todo esse padrão pode ser validado estaticamente (fixtures de `jq`, testes
de sintaxe) mas **não prova** como o Swarm real vai se comportar. No
primeiro uso real: rode como dry-run que para depois do build + GET da
spec, sem chamar o `update` — a pergunta mais cara ("o Swarm anexa digest
à imagem da task desse jeito específico?") só um disparo real responde, e
o custo de descobrir isso num dry-run é zero.
