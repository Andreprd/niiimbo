# Política de segurança

## Como reportar uma vulnerabilidade
Se você encontrar uma falha de segurança na Niiimbo, não abra uma issue pública.
Envie os detalhes pelo recurso "Report a vulnerability" na aba Security do repositório.

Inclua, se possível:
- descrição do problema e do impacto;
- passos para reproduzir;
- versão ou commit afetado.

Respondo em até 7 dias.

## Boas práticas adotadas
- Nenhuma credencial é guardada no repositório.
- Deploy na AWS via GitHub Actions com OIDC, sem chaves de acesso de longo prazo.
- Pontuação dos simulados calculada no servidor.
