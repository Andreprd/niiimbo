variable "name" {
  description = "Prefixo dos recursos."
  type        = string
}

variable "build_dir" {
  description = "Pasta com o build das Lambdas (services/api/dist)."
  type        = string
}

variable "lambda_runtime" {
  description = "Runtime Node.js das Lambdas. Atualize quando a AWS lançar uma versão LTS mais nova."
  type        = string
  default     = "nodejs22.x"
}

variable "questions_bucket" {
  type = object({ id = string, arn = string })
}

variable "table" {
  type = object({ name = string, arn = string })
}

variable "jwt_issuer" {
  description = "Issuer do Cognito user pool."
  type        = string
}

variable "jwt_audience" {
  description = "ID do app client do Cognito."
  type        = string
}

variable "origin_secret" {
  description = "Valor do cabeçalho que o CloudFront envia para provar que a requisição passou por ele."
  type        = string
  sensitive   = true
}

variable "log_retention_days" {
  type    = number
  default = 14
}

variable "throttle_rate_limit" {
  description = "Requisições por segundo permitidas na API (média)."
  type        = number
  default     = 20
}

variable "throttle_burst_limit" {
  description = "Pico de requisições permitido na API."
  type        = number
  default     = 40
}
