# Como colocar no ar

Faça na ordem. Cada etapa diz o que você vai ver quando der certo.

## 0. Ferramentas no seu computador

- [Node.js 22.18 ou superior](https://nodejs.org)
- [Terraform 1.10 ou superior](https://developer.hashicorp.com/terraform/install)
- [AWS CLI v2](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html)
- Git

## 1. Conta AWS pessoal

1. Crie uma conta AWS **pessoal** (não use a da empresa). Use um e-mail seu.
2. Na criação, escolha o plano **Paid**. Ele também recebe os créditos de boas-vindas e as cotas sempre gratuitas, e é o que permite usar o plano de preço fixo gratuito do CloudFront. O plano Free fecha a conta depois de 6 meses.
3. Ative **MFA** no usuário root e não use mais o root no dia a dia.
4. Crie um usuário de administração pelo **IAM Identity Center** e configure a CLI:
   ```bash
   aws configure sso      # siga as instruções
   aws sts get-caller-identity --profile <seu-perfil>
   export AWS_PROFILE=<seu-perfil>
   ```
5. Antes de qualquer recurso, crie no console um **AWS Budget** de US$ 5 com alerta por e-mail. O Terraform cria outro depois, mas este protege desde o primeiro minuto.

## 2. Testar localmente

```bash
cd services/api && npm ci && npm test && npm run build && cd ../..
npm run dev          # http://localhost:5173
```
Sem a pasta `data/private`, o app usa as questões de exemplo. Para usar o banco completo, coloque os arquivos `<cert>.json` em `data/private/` (essa pasta nunca vai para o Git).

## 3. Bucket do estado do Terraform (uma vez)

```bash
cd infra/bootstrap
terraform init
terraform apply
```
Anote a saída `state_bucket`.

## 4. Primeiro deploy (local, como administrador)

```bash
cd ../envs/prod
cp prod.tfvars.example prod.tfvars     # preencha: repositório, state_bucket, e-mail
terraform init -backend-config="bucket=<state_bucket>" -backend-config="region=sa-east-1"
terraform plan  -var-file=prod.tfvars
terraform apply -var-file=prod.tfvars
```
Confirme o e-mail de inscrição dos alarmes que a AWS vai enviar.

## 5. Enviar o banco de questões e o site

```bash
cd ../../..
npm run questions:upload -- $(terraform -chdir=infra/envs/prod output -raw questions_bucket)
aws s3 sync apps/web s3://$(terraform -chdir=infra/envs/prod output -raw site_bucket) --delete
```
Abra o endereço da saída `url`.

## 6. Plano gratuito do CloudFront

No console do CloudFront, abra a distribuição criada e assine o plano de preço fixo **Free**. Confira qual web ACL ficou associado (veja `docs/costs.md`).

## 7. Pipeline no GitHub

1. No repositório, em **Settings → Environments**, crie o environment `production` e marque **Required reviewers** com você.
2. Em **Settings → Secrets and variables → Actions → Variables**, crie:
   - `AWS_PLAN_ROLE_ARN` e `AWS_DEPLOY_ROLE_ARN`: saída `github_roles` do Terraform
   - `TF_STATE_BUCKET`: saída do bootstrap
   - `ALERT_EMAIL`: seu e-mail
3. A partir daí: pull request roda testes, Checkov e `terraform plan`; merge na `main` roda o deploy depois da sua aprovação.

## Domínio próprio (opcional)

Preencha `domain_name` no `prod.tfvars`.
- **Domínio no Route 53:** preencha também `hosted_zone_id`; o Terraform cria os registros.
- **Domínio em outro provedor (ou subdomínio gratuito):** rode o `apply`, crie no seu DNS os registros da saída `certificate_validation_records` e um CNAME do domínio para o `cloudfront_domain`, e rode o `apply` de novo quando o certificado for emitido.

## Desligar tudo

```bash
terraform -chdir=infra/envs/prod destroy -var-file=prod.tfvars
```
A tabela do DynamoDB e o user pool do Cognito têm proteção contra exclusão; desligue `deletion_protection` nos módulos antes, se quiser apagar de verdade.
