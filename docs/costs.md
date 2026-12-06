# Custos

Estimativa para um projeto pessoal com pouco tráfego, em uma conta AWS no **plano Paid**.
Valores de referência; confira sempre na calculadora e na página de preços da AWS.

| Serviço | O que usamos | Custo esperado |
|---|---|---|
| CloudFront + WAF + DNS | Plano de preço fixo **Free** do CloudFront (inclui WAF, proteção DDoS e cota mensal de requisições e transferência) | US$ 0 |
| Lambda | 2 funções arm64, 256 MB | US$ 0 dentro da cota sempre gratuita |
| API Gateway (HTTP API) | Poucos milhares de requisições | Centavos |
| DynamoDB | Sob demanda, poucos MB | US$ 0 dentro da cota sempre gratuita; PITR custa centavos por GB |
| Cognito | Poucos usuários | US$ 0 dentro da cota gratuita |
| S3 | Site, questões, CloudTrail e estado do Terraform | Centavos |
| CloudWatch | 6 alarmes, 1 dashboard, logs com 14 dias de retenção | US$ 0 dentro da cota gratuita |
| CloudTrail | Primeira trilha de eventos de gerenciamento | US$ 0 (só o S3) |
| Budgets, Access Analyzer (acesso externo), ACM | | US$ 0 |
| GuardDuty, Security Hub | Desligados (`enable_security_services = false`) | Pagos após o teste gratuito |
| Domínio próprio | Opcional | Registro anual |

**Total esperado: de US$ 0 a cerca de US$ 1 por mês**, mais o domínio se você usar um.

## Atenção

- O plano de preço fixo do CloudFront é assinado no console do CloudFront, na distribuição. Contas no plano Free Tier da AWS não podem usá-lo; a conta precisa estar no plano Paid.
- Se a distribuição **não** estiver no plano de preço fixo, o WAF é cobrado à parte (web ACL e regras por mês). Nesse caso, use `enable_waf = false` ou assine o plano.
- Se a assinatura do plano criar um web ACL próprio, confira no console qual web ACL ficou associado e ajuste `enable_waf` para o Terraform não disputar a associação.
- Nunca crie NAT Gateway, EC2 ou RDS ligados 24 horas neste projeto: são os itens que geram conta sem você perceber.
- O orçamento do AWS Budgets avisa por e-mail em 50% e 100% do gasto real e em 100% do previsto.
