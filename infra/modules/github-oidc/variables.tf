variable "name" {
  type = string
}

variable "github_repository" {
  description = "Repositório no formato dono/nome (ex.: Andreprd/niiimbo)."
  type        = string
}

variable "state_bucket" {
  description = "Bucket do estado do Terraform (saída do bootstrap)."
  type        = string
}
