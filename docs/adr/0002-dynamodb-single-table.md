# ADR 0002: DynamoDB com single-table design em vez de RDS

**Status:** aceito

## Contexto
Os acessos são conhecidos e simples: histórico de um usuário e ranking de uma prova.

## Decisão
Uma tabela com `pk`/`sk` e um GSI para o ranking, em modo sob demanda.

## Consequências
- Sem servidor de banco ligado 24 horas (RDS custaria por hora mesmo sem uso).
- Cada tela é atendida por uma única consulta.
- Novos padrões de acesso exigem planejar chaves ou índices; consultas ad hoc são limitadas.
