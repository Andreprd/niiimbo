# ADR 0007: Terraform com módulos e estado remoto no S3

**Status:** aceito

## Contexto
A infraestrutura precisa ser reproduzível, revisável em pull request e fácil de estudar.

## Decisão
Terraform com um módulo por responsabilidade (`storage`, `auth`, `api`, `edge`, `observability`, `github-oidc`, `guardrails`), composto em `envs/prod`. Estado em S3 versionado e criptografado, com o lockfile nativo do S3 (Terraform 1.10 ou superior), sem tabela DynamoDB para lock.

## Consequências
- Um ambiente novo (por exemplo, `envs/dev`) é só outra composição dos mesmos módulos.
- O bootstrap do bucket de estado roda uma vez, com estado local.
