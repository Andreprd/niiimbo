# ADR 0006: Banco de questões servido pela API e publicado no repositório

**Status:** revisado (a primeira versão mantinha o banco fora do Git)

## Contexto
O banco de questões é o principal ativo do projeto. A primeira decisão foi deixá-lo só em um bucket S3 privado, com o repositório trazendo apenas exemplos. O problema: se o site saísse do ar, ninguém conseguiria usar o projeto pelo GitHub.

## Decisão
- O banco completo fica em `data/private/` no repositório, sob licença não comercial.
- Em produção, o banco continua em um bucket S3 privado, enviado por `npm run questions:upload`. O sorteio acontece no servidor e o navegador recebe só as questões do simulado.

## Consequências
- Quem clona o repositório roda o app completo com `npm run dev`, mesmo sem o site no ar.
- Qualquer pessoa pode copiar as questões; a proteção passa a ser a licença, não o sigilo.
- A API continua sem expor o banco inteiro, o que evita raspagem pelo site e mantém as respostas pequenas.
- O nome da pasta (`private`) ficou por compatibilidade com os scripts.
