variable "name" {
  description = "Prefixo dos recursos."
  type        = string
}

variable "deletion_protection" {
  description = "Protege a tabela do DynamoDB contra exclusão acidental."
  type        = bool
  default     = true
}
