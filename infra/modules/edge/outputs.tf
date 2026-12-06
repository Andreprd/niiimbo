output "distribution_id" {
  value = aws_cloudfront_distribution.this.id
}

output "distribution_arn" {
  value = aws_cloudfront_distribution.this.arn
}

output "url" {
  value = "https://${var.domain_name != "" ? var.domain_name : aws_cloudfront_distribution.this.domain_name}"
}

output "cloudfront_domain" {
  value = aws_cloudfront_distribution.this.domain_name
}

output "certificate_validation_records" {
  description = "Registros DNS para validar o certificado quando o domínio não está no Route 53."
  value = var.domain_name != "" && var.hosted_zone_id == "" ? [
    for o in aws_acm_certificate.this[0].domain_validation_options : {
      name  = o.resource_record_name
      type  = o.resource_record_type
      value = o.resource_record_value
    }
  ] : []
}

output "web_acl_name" {
  value = var.enable_waf ? aws_wafv2_web_acl.this[0].name : null
}
