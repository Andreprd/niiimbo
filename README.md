# Niiimbo ☁️

Simulados gratuitos para certificações AWS, no mesmo formato da prova oficial.

**Demo:** https://Andreprd.github.io/niiimbo/

## Por que criei

Durante os estudos para as certificações AWS, percebi que muitos simulados são pagos ou trazem questões muito diferentes da prova real: perguntas curtas, que testam definição em vez de raciocínio. A prova da AWS cobra outra coisa: um cenário de negócio com várias restrições ao mesmo tempo (custo, prazo, segurança, disponibilidade) e alternativas que parecem todas certas, mas só uma atende a tudo.

A Niiimbo nasceu para treinar exatamente esse tipo de questão.

## Funcionalidades

- **13 certificações AWS**, organizadas por nível:
  - Fundamentos: Cloud Practitioner, AI Practitioner
  - Associado: Solutions Architect, Developer, Data Engineer, CloudOps Engineer, Machine Learning Engineer
  - Profissional: Solutions Architect, DevOps Engineer, Generative AI Developer
  - Especialidade: Security, Advanced Networking
  - Business: AI Business Strategist
- **364 questões** escritas no estilo da prova: cenário completo, qualificadores como "MENOR sobrecarga operacional" e alternativas em forma de ação.
- **Modo Estudo:** a correção aparece ao clicar, com o motivo da alternativa certa e o motivo de **cada** alternativa errada.
- **Modo Prova:** número de questões e tempo oficiais, cronômetro com pausa, marcar para revisão, tela de revisão e correção só no final.
- **Tela da questão no modelo do simulado oficial**, incluindo o campo opcional de **nível de confiança** e o botão "Reportar um problema".
- **Resultado** com nota de 100 a 1000, desempenho por tema e acertos por nível de confiança.
- **Histórico** dos últimos simulados, com revisão questão por questão.
- **Rodízio de questões:** cada simulado prioriza as questões que você viu menos vezes.
- Modo claro e escuro, layout responsivo para celular.

## Decisões técnicas e por que tomei cada uma

### 1. Um único arquivo HTML, sem framework
Todo o app está em `index.html`, com HTML, CSS e JavaScript puro.
- **Por quê:** é o jeito mais rápido de validar a ideia. Não há build, dependências nem servidor; basta abrir o arquivo ou publicar no GitHub Pages.
- **Trade-off:** o arquivo fica grande e mais difícil de manter conforme cresce. A migração para Next.js está no roadmap.

### 2. Banco de questões fixo, em vez de gerar questões com IA
A primeira versão gerava as questões com IA a cada simulado. Troquei por um banco de questões escrito e revisado.
- **Custo:** gerar questões consome tokens a cada simulado. Com o banco fixo, o custo por uso é zero.
- **Qualidade e confiabilidade:** questões geradas na hora podem vir com gabarito errado ou desatualizado, e não dá para revisar antes de o usuário ver. Um banco fixo pode ser revisado, testado e corrigido.
- **Velocidade:** o simulado abre na hora, sem esperar a geração.
- **Trade-off:** o banco precisa ser ampliado manualmente. Para compensar, o app alterna as questões priorizando as menos vistas.

### 3. Formato igual ao da prova oficial
- Enunciados com cenário e restrições, porque a prova testa a aplicação do conhecimento, não a definição.
- Distratores plausíveis (opções que funcionam, mas falham em um requisito), porque é isso que diferencia quem está pronto.
- Explicação de cada alternativa errada, porque entender por que a B está errada ensina tanto quanto saber que a C está certa.
- Domínios e tamanhos de prova baseados nos guias oficiais de cada exame.

### 4. Validação do gabarito
- Um teste automático embaralha as alternativas de todas as questões várias vezes e confirma que o gabarito e as explicações continuam apontando para o texto certo.
- As questões foram revisadas contra a documentação da AWS, com atenção a serviços que mudaram recentemente (por exemplo, zero-ETL para bancos autogerenciados e os novos planos de suporte).
- Como a AWS muda serviços com frequência, o botão **Reportar um problema** existe para encontrar e corrigir questões desatualizadas.

### 5. Dados salvos no navegador
Quando aberto direto do GitHub Pages, o histórico, o rodízio de questões e o tema ficam no `localStorage`.
- **Por quê:** funciona sem backend e sem cadastro, que é o suficiente para estudar sozinho.
- **Limitação:** os dados ficam só naquele navegador. Login, histórico na nuvem e ranking dependem do backend previsto no roadmap.

### 6. Identidade visual própria
- Selos próprios por nível (cinza, azul, verde-água, roxo e rosa) em vez dos badges oficiais, que são marca registrada da AWS.
- O nome não usa "AWS" nem "Amazon", seguindo as regras de marca da AWS para projetos de terceiros.

## Como rodar

```bash
git clone https://github.com/Andreprd/niiimbo.git
cd niiimbo
# abra o index.html no navegador
```

## Roadmap

- [ ] Migrar para Next.js
- [ ] Login e histórico na nuvem com Supabase
- [ ] Ranking entre usuários
- [ ] Ampliar o banco para pelo menos 65 questões próprias por certificação
- [ ] Plano de estudos gerado por IA a partir dos erros
- [ ] PWA instalável no celular

## Aviso

Projeto independente, sem vínculo com a Amazon Web Services. AWS e os nomes das certificações são marcas da Amazon.com, Inc. ou de suas afiliadas. As questões são originais e não reproduzem questões das provas oficiais.
