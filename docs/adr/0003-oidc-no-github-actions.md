# ADR 0003: OIDC no GitHub Actions em vez de chaves de acesso

**Status:** aceito

## Contexto
O pipeline precisa de credenciais da AWS. Chaves de longo prazo guardadas como segredo podem vazar e precisam de rotação.

## Decisão
Provedor OIDC do GitHub na conta e duas roles:
- `plan`: somente leitura + estado do Terraform; aceita pull requests e a branch main.
- `deploy`: aceita só o environment `production`, que exige aprovação manual no GitHub.

## Consequências
- Nenhum segredo da AWS no GitHub; credenciais temporárias de até 1 hora.
- A role de deploy usa PowerUserAccess e IAM limitado ao prefixo do projeto, com negação explícita de anexar políticas de admin. Não é privilégio mínimo absoluto: é o equilíbrio entre segurança e manter o Terraform funcionando sem ajustar a política a cada recurso novo.
- O primeiro `terraform apply` é feito localmente por um usuário administrador, porque é ele que cria as roles.
