# ADR 0005: Região sa-east-1 (São Paulo)

**Status:** aceito

## Contexto
O público é brasileiro. Os serviços regionais (API, Lambda, DynamoDB) definem a latência das chamadas de API.

## Decisão
Recursos regionais em `sa-east-1`. WAF e certificados do CloudFront ficam em `us-east-1`, como a AWS exige.

## Consequências
- Menor latência para usuários no Brasil.
- Preços em sa-east-1 são maiores que em us-east-1, mas o volume fica dentro das cotas gratuitas.
