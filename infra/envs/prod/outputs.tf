output "url" {
  description = "Endereço do site."
  value       = module.edge.url
}

output "site_bucket" {
  description = "Bucket onde o pipeline publica o frontend."
  value       = module.storage.site_bucket.id
}

output "questions_bucket" {
  description = "Bucket privado do banco de questões (npm run questions:upload -- <este valor>)."
  value       = module.storage.questions_bucket.id
}

output "distribution_id" {
  description = "Usado para invalidar o cache após o deploy."
  value       = module.edge.distribution_id
}

output "cognito" {
  value = {
    user_pool_id = module.auth.user_pool_id
    client_id    = module.auth.client_id
    region       = var.region
  }
}

output "github_roles" {
  description = "Cadastre como variáveis do repositório: AWS_PLAN_ROLE_ARN e AWS_DEPLOY_ROLE_ARN."
  value = {
    plan   = module.github_oidc.plan_role_arn
    deploy = module.github_oidc.deploy_role_arn
  }
}

output "certificate_validation_records" {
  description = "Crie estes registros no seu DNS se o domínio não estiver no Route 53."
  value       = module.edge.certificate_validation_records
}

output "dashboard" {
  value = module.observability.dashboard_name
}
