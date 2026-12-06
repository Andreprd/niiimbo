# Ambiente de produção: compõe os módulos.
#
#   usuário ─► CloudFront (WAF, TLS, cache, headers) ─┬─► S3 privado (site)
#                                                     └─► /api/* ─► API Gateway ─► Lambdas ─► S3 (questões) / DynamoDB
#                                                                       │
#                                                                   Cognito (JWT)

locals {
  name = var.project
}

# Segredo que o CloudFront envia para a API; chamadas diretas ao API Gateway são recusadas.
resource "random_password" "origin_secret" {
  length  = 48
  special = false
}

module "storage" {
  source = "../../modules/storage"
  name   = local.name
}

module "auth" {
  source = "../../modules/auth"
  name   = local.name
}

module "api" {
  source             = "../../modules/api"
  name               = local.name
  build_dir          = "${path.root}/../../../services/api/dist"
  lambda_runtime     = var.lambda_runtime
  questions_bucket   = module.storage.questions_bucket
  table              = module.storage.table
  jwt_issuer         = module.auth.issuer
  jwt_audience       = module.auth.client_id
  origin_secret      = random_password.origin_secret.result
  log_retention_days = var.log_retention_days
}

module "edge" {
  source = "../../modules/edge"
  providers = {
    aws           = aws
    aws.us_east_1 = aws.us_east_1
  }
  name           = local.name
  region         = var.region
  site_bucket    = module.storage.site_bucket
  api_domain     = module.api.api_domain
  origin_secret  = random_password.origin_secret.result
  domain_name    = var.domain_name
  hosted_zone_id = var.hosted_zone_id
  enable_waf     = var.enable_waf
}

module "observability" {
  source           = "../../modules/observability"
  name             = local.name
  alarm_email      = var.alert_email
  function_names   = module.api.function_names
  api_id           = module.api.api_id
  access_log_group = module.api.access_log_group
  distribution_id  = module.edge.distribution_id
}

module "github_oidc" {
  source            = "../../modules/github-oidc"
  name              = local.name
  github_repository = var.github_repository
  state_bucket      = var.state_bucket
}

module "guardrails" {
  source                   = "../../modules/guardrails"
  name                     = local.name
  monthly_budget_usd       = var.monthly_budget_usd
  budget_email             = var.alert_email
  enable_cloudtrail        = var.enable_cloudtrail
  enable_security_services = var.enable_security_services
}
