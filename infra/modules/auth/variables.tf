variable "name" {
  description = "Prefixo dos recursos."
  type        = string
}

variable "deletion_protection" {
  description = "Impede apagar o user pool (e os usuários) por engano."
  type        = bool
  default     = true
}
