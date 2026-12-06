# ADR 0004: API atrás do mesmo CloudFront do site

**Status:** aceito

## Contexto
O HTTP API do API Gateway não aceita AWS WAF diretamente, e um domínio separado para a API exigiria CORS.

## Decisão
O CloudFront roteia `/api/*` para o API Gateway e envia um cabeçalho secreto. As Lambdas recusam requisições sem ele.

## Consequências
- WAF, TLS na borda e cabeçalhos de segurança valem para site e API.
- Sem CORS: tudo no mesmo domínio.
- O endpoint padrão do API Gateway continua existindo, mas não responde sem o cabeçalho. O throttling do API Gateway limita o custo de tentativas diretas.
