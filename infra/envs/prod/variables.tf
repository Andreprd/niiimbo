variable "project" {
  description = "Nome do projeto, usado como prefixo dos recursos."
  type        = string
  default     = "niiimbo"
}

variable "region" {
  description = "Região principal. sa-east-1 (São Paulo) dá a menor latência para o Brasil."
  type        = string
  default     = "sa-east-1"
}

variable "github_repository" {
  description = "Repositório no formato dono/nome, usado na confiança OIDC."
  type        = string
}

variable "state_bucket" {
  description = "Bucket do estado do Terraform (saída do bootstrap)."
  type        = string
}

variable "alert_email" {
  description = "E-mail para alarmes e alertas de custo."
  type        = string
  default     = ""
}

variable "domain_name" {
  description = "Domínio próprio opcional. Vazio = endereço gratuito *.cloudfront.net."
  type        = string
  default     = ""
}

variable "hosted_zone_id" {
  description = "Zona do Route 53 do domínio, se ele estiver no Route 53."
  type        = string
  default     = ""
}

variable "enable_waf" {
  description = "Associa o AWS WAF ao CloudFront."
  type        = bool
  default     = true
}

variable "enable_security_services" {
  description = "Liga GuardDuty e Security Hub (pagos após o teste gratuito)."
  type        = bool
  default     = false
}

variable "enable_cloudtrail" {
  type    = bool
  default = true
}

variable "monthly_budget_usd" {
  type    = number
  default = 5
}

variable "lambda_runtime" {
  type    = string
  default = "nodejs22.x"
}

variable "log_retention_days" {
  type    = number
  default = 14
}
