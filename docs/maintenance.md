# Manutenção: o que fazer depois que está no ar

O projeto foi desenhado para rodar anos sem você mexer no dia a dia. Nada nele depende de "12 meses grátis": só usa cotas sempre gratuitas e o plano gratuito do CloudFront. Mas nenhum sistema na nuvem é manutenção zero. Isto é o que existe, e o que já está automatizado.

## Automático

| O quê | Como |
|---|---|
| Certificado HTTPS | O ACM renova sozinho (ou o certificado padrão do CloudFront, sem domínio próprio). |
| Atualizações de dependências | O Dependabot abre pull requests mensais; o CI testa cada um. Você só aprova. |
| Mudanças feitas fora do código | O workflow `drift` roda toda segunda e falha se a infraestrutura real divergir do Terraform. |
| Erros e lentidão | Alarmes do CloudWatch mandam e-mail. |
| Custo inesperado | O AWS Budgets manda e-mail em 50% e 100% do orçamento. |
| Patches de sistema operacional | Não existem: tudo é serverless. |

## Uma vez por ano (cerca de 30 minutos)

1. **Runtime das Lambdas:** a AWS descontinua versões antigas do Node.js. Quando avisar por e-mail ou pelo AWS Health, mude `lambda_runtime` em `infra/envs/prod/variables.tf` (por exemplo, para a próxima LTS), ajuste `target` em `services/api/build.mjs` e abra um pull request. Funções em runtime descontinuado continuam rodando por um tempo, mas deixam de receber correções e depois não podem ser atualizadas.
2. **Versões do Terraform e do provider AWS:** aprove os pull requests do Dependabot.
3. **Domínio próprio:** renove o registro, se tiver um (ative a renovação automática no registrador).
4. **Revisar o Budget e os alarmes:** confira se os e-mails ainda chegam.

## Se você sumir por um ano

O site continua no ar. Os riscos, em ordem de probabilidade:
- dependências desatualizadas (o Dependabot terá vários pull requests esperando);
- runtime do Node.js descontinuado (a função segue rodando por um período; resolva como no item 1);
- cartão de crédito vencido na conta AWS (atualize em Billing para a conta não ser suspensa).
