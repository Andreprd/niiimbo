# Niiimbo

Simulados gratuitos para certificações AWS no formato da prova oficial, rodando em uma arquitetura serverless na AWS, com infraestrutura como código, CI/CD com OIDC e segurança em camadas.

**Demo:** `https://<sua-distribuicao>.cloudfront.net`

## Por que este projeto existe

Muitos simulados são caros ou trazem perguntas curtas que testam definição. A prova da AWS cobra outra coisa: cenários com várias restrições ao mesmo tempo e alternativas que parecem todas certas. A Niiimbo treina esse tipo de questão, com a explicação de **cada** alternativa errada.

O projeto também é um portfólio de cloud: a infraestrutura foi desenhada para ter segurança, baixa latência no Brasil e custo perto de zero, e cada decisão está documentada.

## Funcionalidades

- 13 certificações AWS, de Fundamentos a Especialidade e Business.
- Modo Estudo, com correção na hora, e modo Prova, com tempo oficial, pausa e revisão.
- Tela de questão no modelo do simulado oficial, com nível de confiança.
- Resultado por tema e por nível de confiança, histórico e revisão questão por questão.
- Rodízio: cada simulado prioriza as questões que você viu menos vezes.

## Arquitetura

```mermaid
flowchart LR
  U[Usuário] -->|HTTPS| CF[CloudFront + WAF]
  CF -->|"/*"| S3W[(S3 privado · site)]
  CF -->|"/api/*"| API[API Gateway]
  API -->|JWT| COG[Cognito]
  API --> L[Lambdas TypeScript arm64]
  L --> S3Q[(S3 privado · questões)]
  L --> DDB[(DynamoDB)]
  L --> CW[CloudWatch + X-Ray]
```

Detalhes em [docs/architecture.md](docs/architecture.md).

| Objetivo | Como |
|---|---|
| Baixa latência | CloudFront com TLS na borda e cache; recursos regionais em São Paulo; Lambdas arm64 com pacotes de poucos KB |
| Segurança | WAF, buckets privados com OAC, API acessível só via CloudFront, JWT do Cognito, uma role IAM por função, OIDC no pipeline, Checkov em todo PR ([docs/security.md](docs/security.md)) |
| Custo perto de zero | Só serviços com cota sempre gratuita e o plano gratuito do CloudFront ([docs/costs.md](docs/costs.md)) |
| Pouca manutenção | Serverless, Dependabot, detecção semanal de drift, alarmes e orçamento ([docs/maintenance.md](docs/maintenance.md)) |

## Stack

**App:** HTML, CSS e JavaScript (frontend) · TypeScript, Node.js 22 e esbuild (API) · testes com `node:test`
**AWS:** CloudFront, WAF, S3, API Gateway, Lambda, DynamoDB, Cognito, CloudWatch, X-Ray, SNS, CloudTrail, IAM Access Analyzer, Budgets, ACM, Route 53
**IaC e CI/CD:** Terraform (módulos, estado em S3 com lockfile nativo) · GitHub Actions com OIDC · Checkov · Dependabot

## Estrutura

```
apps/web/          Frontend
services/api/      Lambdas, testes e build
data/private/      Banco completo: 364 questões em 13 certificações
data/questions/    Amostra mínima usada nos testes
scripts/           Servidor local, validação e envio do banco
infra/             Terraform: bootstrap, módulos e ambiente prod
.github/           CI, deploy, drift e Dependabot
docs/              Arquitetura, segurança, custos, ADRs e guias
```

## Rodar localmente

Precisa do Node.js 22.18 ou mais novo.

```bash
git clone https://github.com/Andreprd/niiimbo-aws-exam-prep.git
cd niiimbo-aws-exam-prep
cd services/api && npm ci && npm test && cd ../..
npm run dev   # http://localhost:5173
```

O servidor local usa o banco completo de `data/private` e simula a API, sem precisar de conta AWS. Se o site estiver fora do ar, este é o caminho para continuar estudando.

## Colocar no ar

Passo a passo em [docs/deploy.md](docs/deploy.md).

## Decisões de arquitetura

| ADR | Decisão |
|---|---|
| [0001](docs/adr/0001-serverless-em-vez-de-containers.md) | Serverless em vez de containers ou EC2 |
| [0002](docs/adr/0002-dynamodb-single-table.md) | DynamoDB single-table em vez de RDS |
| [0003](docs/adr/0003-oidc-no-github-actions.md) | OIDC no GitHub Actions em vez de chaves de acesso |
| [0004](docs/adr/0004-api-atras-do-cloudfront.md) | API atrás do mesmo CloudFront do site |
| [0005](docs/adr/0005-sa-east-1.md) | Região sa-east-1 |
| [0006](docs/adr/0006-banco-de-questoes-privado.md) | Questões servidas pela API, com o banco também público no repositório |
| [0007](docs/adr/0007-terraform-com-modulos.md) | Terraform com módulos e estado remoto |

## Roadmap

- [x] API serverless, infraestrutura em Terraform e pipeline com OIDC
- [ ] Login no frontend com Cognito; histórico e ranking na nuvem
- [ ] Migração do frontend para Next.js com TypeScript (e CSP sem `unsafe-inline`)
- [ ] Ambiente `dev` efêmero por pull request
- [ ] Ampliar o banco para 65 questões próprias por prova

## Como este projeto foi feito

Usei IA como par de programação para acelerar a escrita do código e da documentação. As decisões de arquitetura, a revisão, o deploy na AWS e a manutenção são meus. Os problemas que encontrei pelo caminho estão em [docs/diario.md](docs/diario.md).

## Sobre

<!-- Escreva aqui, com as suas palavras: por que fez o projeto, o que aprendeu e o que achou mais difícil. -->

## Estudar o código

Quer entender ou recriar o projeto? Siga o [guia de estudo](docs/GUIA-DE-ESTUDO.md).

## Licença e aviso

Código e questões sob [PolyForm Noncommercial 1.0.0](LICENSE): pode ler, estudar e usar sem fins comerciais. Vender, revender ou publicar as questões em produto pago não é permitido.

Projeto independente, sem vínculo com a Amazon Web Services. AWS e os nomes das certificações são marcas da Amazon.com, Inc. ou de suas afiliadas. As questões são originais e não reproduzem questões das provas oficiais.

## Contribuindo

Encontrou um erro em alguma questão? Veja o [guia de contribuição](CONTRIBUTING.md) e abra uma issue.
