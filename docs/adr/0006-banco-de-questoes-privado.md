# ADR 0006: Banco de questões privado, servido pela API

**Status:** aceito

## Contexto
O repositório é público para mostrar o código, mas o banco de questões é o principal ativo do produto.

## Decisão
O banco completo fica em um bucket S3 privado, enviado por `npm run questions:upload`. O repositório tem só exemplos. O sorteio acontece no servidor, e o navegador recebe apenas as questões do simulado.

## Consequências
- Clonar o repositório não dá acesso ao banco.
- O app depende da API para funcionar; abrir o HTML direto do disco não basta (use `npm run dev`).
- O validador roda no CI sobre os exemplos e localmente sobre o banco completo antes do envio.
