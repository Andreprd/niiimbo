# Arquitetura

```mermaid
flowchart LR
  U[Usuário] -->|HTTPS| CF[CloudFront<br/>TLS na borda · cache · headers de segurança]
  WAF[AWS WAF<br/>rate limit · regras gerenciadas] -.protege.- CF
  CF -->|"/* (OAC)"| S3W[(S3 privado<br/>site estático)]
  CF -->|"/api/* + x-origin-verify"| APIGW[API Gateway<br/>HTTP API · throttling]
  APIGW -->|JWT| COG[Cognito<br/>user pool]
  APIGW --> LQ[Lambda questions<br/>arm64]
  APIGW --> LA[Lambda attempts<br/>arm64]
  LQ -->|s3:GetObject| S3Q[(S3 privado<br/>banco de questões)]
  LA -->|s3:GetObject| S3Q
  LA -->|Get/Put/Update/Query| DDB[(DynamoDB<br/>single-table)]
  LQ & LA --> CW[CloudWatch<br/>logs · métricas · X-Ray]
  CW --> SNS[SNS<br/>alarmes por e-mail]
```

## Caminho de uma requisição

1. O navegador acessa o domínio do CloudFront. O TLS termina no ponto de presença mais próximo (há pontos em São Paulo).
2. O AWS WAF avalia a requisição: limite por IP, reputação de IP, regras comuns (SQLi, XSS) e entradas maliciosas conhecidas.
3. Páginas e arquivos estáticos vêm do bucket S3 do site, que é privado. Só o CloudFront consegue ler, por meio do Origin Access Control.
4. Rotas `/api/*` seguem para o API Gateway. O CloudFront acrescenta o cabeçalho secreto `x-origin-verify`; quem chamar o API Gateway diretamente, pulando o WAF, recebe 403 da Lambda.
5. Rotas que exigem login passam pelo autorizador JWT do API Gateway, que valida o token emitido pelo Cognito antes de invocar a Lambda.
6. As Lambdas leem o banco de questões no S3 privado (com cache em memória) e gravam tentativas e ranking no DynamoDB.

## Rotas da API

| Rota | Lambda | Login | O que faz |
|---|---|---|---|
| `GET /api/catalog` | questions | Não | Quantidade de questões por prova e por tema |
| `POST /api/exams` | questions | Não | Sorteia as questões de um simulado, priorizando as menos vistas |
| `POST /api/questions/batch` | questions | Não | Busca questões pelo id, para revisar simulados antigos |
| `GET /api/ranking/{cert}` | attempts | Não | Melhores notas da versão prova |
| `GET /api/attempts` | attempts | Sim | Últimos simulados do usuário |
| `POST /api/attempts` | attempts | Sim | Corrige no servidor e salva um simulado |

O navegador nunca recebe o banco completo: só as questões do simulado em andamento.

## Modelo de dados (DynamoDB, single-table)

| pk | sk | Atributos | Uso |
|---|---|---|---|
| `USER#<sub>` | `ATTEMPT#<data>#<uuid>` | nota, acertos, itens | Histórico do usuário (consulta pela pk, ordem decrescente) |
| `RANK#<cert>` | `USER#<sub>` | score, name, at, gsi1pk, gsi1sk | Melhor nota do usuário na prova |

O índice `gsi1` (`gsi1pk = RANK#<cert>`, `gsi1sk = nota`) devolve o ranking já ordenado. A melhor nota só é gravada com `ConditionExpression` se for maior que a anterior, sem precisar ler antes.

## Estrutura do repositório

```
apps/web/          Frontend (HTML, CSS e JS em um arquivo; migração para Next.js planejada)
services/api/      Lambdas em TypeScript, testes e build com esbuild
data/questions/    Questões de exemplo (o banco completo fica no S3 privado)
scripts/           Servidor local, validação e envio do banco de questões
infra/bootstrap/   Bucket do estado do Terraform (roda uma vez)
infra/modules/     storage, auth, api, edge, observability, github-oidc, guardrails
infra/envs/prod/   Composição dos módulos para produção
.github/           CI, deploy, detecção de drift e Dependabot
docs/              Arquitetura, segurança, custos, decisões (ADRs) e guias
```
