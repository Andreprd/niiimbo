# ADR 0001: Serverless em vez de containers ou EC2

**Status:** aceito

## Contexto
O app tem tráfego baixo e irregular, e precisa custar perto de zero e exigir pouca manutenção por anos.

## Decisão
API Gateway (HTTP API) + Lambda + DynamoDB + S3, sem servidores, VPC ou NAT Gateway.

## Consequências
- Custo proporcional ao uso, dentro das cotas sempre gratuitas.
- Sem sistema operacional para atualizar.
- Cold start em requisições esporádicas; mitigado com arm64 e pacotes de poucos KB (esbuild, AWS SDK do runtime).
- Limite de 15 minutos por execução, irrelevante para este app.
