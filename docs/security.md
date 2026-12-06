# Segurança

## Controles implementados

| Camada | Controle | Onde |
|---|---|---|
| Borda | AWS WAF com limite de requisições por IP, reputação de IP, Common Rule Set e Known Bad Inputs (inclui Log4Shell) | `infra/modules/edge` |
| Borda | HTTPS obrigatório, HTTP/3, cabeçalhos HSTS, CSP, X-Frame-Options, Referrer-Policy e Permissions-Policy | `infra/modules/edge` |
| Origem | Buckets privados com Block Public Access, Object Ownership e política que nega acesso sem TLS | `infra/modules/storage` |
| Origem | Site lido só pelo CloudFront (Origin Access Control com `AWS:SourceArn`) | `infra/modules/edge` |
| Origem | API recusa chamadas que não vieram do CloudFront (cabeçalho secreto comparado em tempo constante) | `services/api/src/lib/http.ts` |
| API | Throttling no API Gateway; corpo limitado a 64 KB; validação de toda entrada | `infra/modules/api`, `services/api/src/lib` |
| API | Nota recalculada no servidor; o cliente envia só as respostas | `services/api/src/lib/attempts.ts` |
| Identidade | Cognito com SRP, MFA opcional, proteção contra enumeração de usuários, tokens de 1 hora | `infra/modules/auth` |
| Identidade | Autorizador JWT no API Gateway para rotas privadas | `infra/modules/api` |
| IAM | Uma role por Lambda, com privilégio mínimo (só o bucket e a tabela necessários) | `infra/modules/api` |
| IAM | GitHub Actions com OIDC: sem chaves de acesso; role de deploy só no environment `production` | `infra/modules/github-oidc` |
| IAM | Role de deploy sem permissão para criar admins (IAM restrito ao prefixo do projeto) | `infra/modules/github-oidc` |
| Dados | Criptografia em repouso (S3, DynamoDB, SNS), PITR no DynamoDB, versionamento nos buckets | vários |
| Dados | Banco completo de questões fora do Git; ranking nunca mostra e-mail | `.gitignore`, `attempts.ts` |
| Auditoria | CloudTrail multi-Região com validação de integridade; IAM Access Analyzer | `infra/modules/guardrails` |
| Custo | AWS Budgets com alertas real e previsto | `infra/modules/guardrails` |
| Pipeline | Checkov em todo pull request; detecção semanal de drift; Dependabot | `.github/` |

## O que nunca vai para o Git

`terraform.tfstate`, arquivos `*.tfvars`, `.env`, chaves e o banco completo de questões (`data/private/`). O `.gitignore` cobre todos. O estado fica em um bucket S3 privado, criptografado e versionado.

## Exceções do Checkov (riscos aceitos)

Cada exceção em `.checkov.yml` foi avaliada. O princípio: aceitar o risco só quando o controle não se aplica ao desenho ou quando o custo não se justifica para um projeto pessoal, e registrar o motivo.

| Check | Decisão |
|---|---|
| KMS gerenciado pelo cliente (S3, DynamoDB, Logs, CloudTrail, env da Lambda) | Os dados já são criptografados com chaves gerenciadas pela AWS. Uma chave própria custa por mês e só faz sentido com requisitos de rotação ou controle de acesso à chave. |
| Logs de acesso do S3, CloudFront e WAF; CloudTrail no CloudWatch; retenção de 1 ano | Aumentam custo de armazenamento e ingestão. Métricas do WAF e do CloudFront e o CloudTrail em S3 cobrem a investigação de incidentes. |
| Replicação entre Regiões, failover de origem | Projeto em uma única Região. O conteúdo do site é reconstruído pelo pipeline; o DynamoDB tem PITR. |
| Lambda em VPC | Exigiria NAT Gateway (custo fixo) sem ganho: as Lambdas só falam com serviços gerenciados da AWS por IAM. |
| DLQ | As invocações são síncronas (API Gateway); não há eventos para reprocessar. |
| Concorrência reservada | Contas novas têm cota baixa de concorrência; o controle de volume é feito pelo WAF e pelo throttling da API. |
| Rotas públicas sem autorizador | Catálogo, sorteio e ranking são públicos por desenho; o abuso é contido pelo WAF e pelo throttling. |
| TLS 1.2 mínimo | O certificado padrão `*.cloudfront.net` não permite configurar. Com domínio próprio, o módulo usa `TLSv1.2_2021`. |
| Restrição geográfica | O site é aberto a qualquer país. |
| Assinatura de código das Lambdas | O pipeline é a única origem dos pacotes e roda com OIDC; fica como melhoria futura. |
| Falsos positivos (versionamento, public access block, lifecycle, Log4j no WAF) | Configurados em recursos separados ou com `count`/`for_each`, que o Checkov não acompanha. |

## Limitações conhecidas

- O CSP permite `'unsafe-inline'` porque o frontend ainda é um único HTML com script embutido. Será trocado por nonces na migração para Next.js.
- Como o navegador precisa mostrar as questões, alguém pode copiá-las uma a uma usando o site. O sorteio no servidor, o WAF e o throttling tornam a cópia em massa trabalhosa, mas não impossível.
- O segredo `x-origin-verify` fica no estado do Terraform e na configuração da Lambda. Para rotacionar: `terraform apply -replace=random_password.origin_secret`.
