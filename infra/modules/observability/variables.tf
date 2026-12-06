variable "name" {
  type = string
}

variable "alarm_email" {
  description = "E-mail que recebe os alarmes (confirme a inscrição no e-mail da AWS)."
  type        = string
  default     = ""
}

variable "function_names" {
  type = map(string)
}

variable "api_id" {
  type = string
}

variable "access_log_group" {
  type = string
}

variable "distribution_id" {
  type = string
}
