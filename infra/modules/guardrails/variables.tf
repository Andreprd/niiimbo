variable "name" {
  type = string
}

variable "monthly_budget_usd" {
  description = "Limite do orçamento mensal em dólares."
  type        = number
  default     = 5
}

variable "budget_email" {
  description = "E-mail dos alertas de custo."
  type        = string
  default     = ""
}

variable "enable_cloudtrail" {
  description = "Cria uma trilha de eventos de gerenciamento (a primeira trilha não cobra pelos eventos)."
  type        = bool
  default     = true
}

variable "trail_retention_days" {
  type    = number
  default = 90
}

variable "enable_security_services" {
  description = "Liga GuardDuty e Security Hub. Eles cobram após o período de teste: ligue para demonstrar e desligue depois."
  type        = bool
  default     = false
}
