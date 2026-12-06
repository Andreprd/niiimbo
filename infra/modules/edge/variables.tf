variable "name" {
  description = "Prefixo dos recursos."
  type        = string
}

variable "region" {
  description = "Região do Cognito, usada na Content-Security-Policy."
  type        = string
}

variable "site_bucket" {
  type = object({ id = string, arn = string, bucket_regional_domain_name = string })
}

variable "api_domain" {
  description = "Domínio do endpoint do API Gateway."
  type        = string
}

variable "origin_secret" {
  type      = string
  sensitive = true
}

variable "domain_name" {
  description = "Domínio próprio (ex.: niiimbo.com.br). Vazio = usa o endereço gratuito *.cloudfront.net."
  type        = string
  default     = ""
}

variable "hosted_zone_id" {
  description = "Zona do Route 53 do domínio. Vazio = você cria os registros de validação e o CNAME manualmente no seu provedor de DNS."
  type        = string
  default     = ""
}

variable "enable_waf" {
  description = "Associa um AWS WAF à distribuição."
  type        = bool
  default     = true
}

variable "waf_rate_limit" {
  description = "Máximo de requisições por IP em 5 minutos antes do bloqueio."
  type        = number
  default     = 500
}

variable "price_class" {
  description = "PriceClass_All inclui os pontos de presença da América do Sul (São Paulo)."
  type        = string
  default     = "PriceClass_All"
}
