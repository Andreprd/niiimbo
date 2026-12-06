output "site_bucket" {
  value = {
    id                          = aws_s3_bucket.this["site"].id
    arn                         = aws_s3_bucket.this["site"].arn
    bucket_regional_domain_name = aws_s3_bucket.this["site"].bucket_regional_domain_name
  }
}

output "questions_bucket" {
  value = {
    id  = aws_s3_bucket.this["questions"].id
    arn = aws_s3_bucket.this["questions"].arn
  }
}

output "table" {
  value = {
    name = aws_dynamodb_table.app.name
    arn  = aws_dynamodb_table.app.arn
  }
}
