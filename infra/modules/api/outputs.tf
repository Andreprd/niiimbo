output "api_id" {
  value = aws_apigatewayv2_api.this.id
}

output "api_domain" {
  description = "Domínio do endpoint do API Gateway, usado como origem no CloudFront."
  value       = replace(aws_apigatewayv2_api.this.api_endpoint, "https://", "")
}

output "function_names" {
  value = { for k, f in aws_lambda_function.fn : k => f.function_name }
}

output "access_log_group" {
  value = aws_cloudwatch_log_group.access.name
}
