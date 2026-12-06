# Guia de estudo

Este guia é para você montar o projeto do zero, entendendo cada peça. Siga as etapas na ordem: cada uma usa o que a anterior criou. Em cada etapa: **o que construir**, **o que aprender** e **como testar**.

Dica: crie os arquivos digitando, sem copiar e colar. Leia o arquivo pronto do repositório só quando travar.

---

## Etapa 1. Os dados (1 hora)

**Construa:** `services/api/src/lib/bank.ts` e `scripts/validate-questions.ts`.

**Aprenda:**
- Por que cada questão tem um `id` estável (histórico e rodízio dependem dele).
- Validar dados antes de usar: o validador é o que impede uma questão com gabarito quebrado de chegar ao usuário.
- TypeScript rodando direto no Node.js 22.18+ (sem compilar), desde que você use só sintaxe "apagável" (sem `enum`).

**Teste:** `node scripts/validate-questions.ts` deve mostrar ✓. Quebre uma questão em `data/questions/sample.json` (por exemplo, apague uma alternativa) e veja o erro aparecer.

## Etapa 2. A lógica da API, sem AWS (2 horas)

**Construa:** `src/lib/select.ts`, `src/lib/routes.ts`, `src/lib/attempts.ts`, `src/lib/http.ts` e os testes em `test/api.test.ts`.

**Aprenda:**
- Separar regra de negócio da infraestrutura: essas funções não sabem que existe Lambda, então são fáceis de testar.
- Por que a nota é recalculada no servidor (o cliente pode mentir).
- Por que o sorteio fica no servidor (o navegador não recebe o banco inteiro).
- Comparação em tempo constante (`timingSafeEqual`) para segredos.

**Teste:** `npm test` em `services/api`. Escreva um teste novo: "um simulado de 5 questões da clf não traz questões da saa".

## Etapa 3. O servidor local (1 hora)

**Construa:** `scripts/dev-server.ts`.

**Aprenda:** como o frontend fala com a API (`fetch` para `/api/...` no mesmo domínio) e por que isso evita CORS. Repare na proteção contra `../` ao servir arquivos.

**Teste:** `npm run dev`, abra `http://localhost:5173`, faça um simulado e veja as chamadas na aba Rede do navegador (F12).

## Etapa 4. As Lambdas (1 hora)

**Construa:** `src/handlers/questions.ts`, `src/handlers/attempts.ts`, `src/lib/source.ts`, `src/lib/db.ts` e `build.mjs`.

**Aprenda:**
- Formato do evento do API Gateway HTTP API (payload 2.0) e o campo `routeKey`.
- Cache em variável de módulo: sobrevive entre invocações enquanto o ambiente da Lambda está "quente".
- Single-table design no DynamoDB (leia `docs/architecture.md`) e `ConditionExpression` para gravar a melhor nota sem ler antes.
- Por que o build deixa o AWS SDK de fora (já vem no runtime) e gera arquivos de poucos KB (cold start menor).

**Teste:** `npm run typecheck && npm run build` e veja o tamanho de `dist/*/index.mjs`.

## Etapa 5. Terraform: estado e armazenamento (2 horas)

**Construa:** `infra/bootstrap/main.tf` e `infra/modules/storage/`.

**Aprenda:**
- O que é o estado do Terraform e por que ele não pode ficar no Git.
- Lock de estado com o lockfile nativo do S3.
- Os quatro pilares de um bucket seguro: Block Public Access, Object Ownership, criptografia e política que nega acesso sem TLS.
- `for_each` para não repetir código.

**Teste:** `terraform fmt -recursive infra` e `terraform validate` (depois de `terraform init -backend=false`).

## Etapa 6. Identidade e API (3 horas)

**Construa:** `infra/modules/auth/` e `infra/modules/api/`.

**Aprenda:**
- Cognito: user pool, app client público, SRP, MFA.
- Autorizador JWT do API Gateway: o token é validado antes de a Lambda rodar (você não paga a invocação de quem não está logado).
- Uma role do IAM por função e políticas com recursos específicos (`resources = [...]`, nunca `"*"` sem motivo).
- Throttling e logs de acesso estruturados.

## Etapa 7. A borda (3 horas)

**Construa:** `infra/modules/edge/`.

**Aprenda:**
- CloudFront com duas origens e `ordered_cache_behavior` para `/api/*`.
- Origin Access Control: o bucket continua privado e só a sua distribuição lê.
- Políticas de cache gerenciadas: cache total para o site, nenhum cache para a API.
- Cabeçalhos de segurança (HSTS, CSP) e por que o CSP ainda precisa de `'unsafe-inline'`.
- WAF: regras gerenciadas e limite por IP; por que o WAF do CloudFront fica em `us-east-1`.
- O truque do cabeçalho secreto para impedir que pulem o CloudFront.

## Etapa 8. Operação e segurança da conta (2 horas)

**Construa:** `infra/modules/observability/`, `infra/modules/guardrails/` e `infra/modules/github-oidc/`.

**Aprenda:**
- Alarmes que importam (erros, throttles, 5xx, latência p95) em vez de alarmar tudo.
- CloudTrail, Access Analyzer e Budgets como base de qualquer conta.
- OIDC: como o GitHub prova para a AWS quem ele é, e como a condição `sub` limita qual branch ou environment pode assumir cada role.

## Etapa 9. Composição e pipeline (2 horas)

**Construa:** `infra/envs/prod/`, `.github/workflows/`, `.checkov.yml` e `.github/dependabot.yml`.

**Aprenda:**
- Compor módulos, passar saídas de um como entrada de outro, e providers com alias.
- CI em pull request (testes, Checkov, plan) e deploy com aprovação.
- Ler o resultado do Checkov e decidir: corrigir ou aceitar o risco e documentar (`docs/security.md`).
- Drift: por que rodar um `plan` agendado.

**Teste:** `checkov -d infra --config-file .checkov.yml` deve passar.

## Etapa 10. Colocar no ar

Siga `docs/deploy.md`.

---

## Perguntas para treinar entrevista

1. Por que DynamoDB e não RDS aqui? E quando você escolheria RDS?
2. Como você impede que alguém chame a API sem passar pelo WAF?
3. O que acontece se o token JWT expirar no meio de um simulado?
4. Por que OIDC é melhor que guardar chaves de acesso no GitHub?
5. Quanto custa rodar este projeto por mês, e o que faria a conta explodir?
6. Como você faria um ambiente de `dev` sem duplicar o código?
7. Quais exceções do Checkov você aceitou e por quê?
8. Como você rotacionaria o segredo `x-origin-verify` sem derrubar o site?
