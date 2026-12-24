# Orquestração

O agente principal coordena a entrega em português do Brasil. Um pedido de análise ou revisão não autoriza implementação por inferência.
Em tarefa localizada, execute diretamente. Em trabalho de equipe, escolha apenas os especialistas necessários conforme [AGENTS.md](../../AGENTS.md).

## Distribuição

- Informe a cada especialista objetivo, modo (leitura, implementação ou validação), fontes, limites, arquivos exclusivos, dependências, skills e critérios de aceite. O checkout é compartilhado. Preserve alterações de outros trabalhos.
- O principal controla a ordem. Paralelize leituras e mudanças independentes. Reserve um responsável por arquivo, lockfile, geração de contratos, banco e execução de serviços na mesma porta. Especialistas não criam equipes.
- Use os modelos disponíveis na sessão conforme a complexidade e as escolhas do usuário. Não fixe nomes de modelos do ambiente de origem.
- Se faltar um perfil, aplique o TOML diretamente e informe a limitação. Não apresente revisão própria como independente.

## Fluxo de entrega

1. Para uma ideia nova, use `product-start`. O especialista `business` identifica invariantes e exemplos de aceite. `architect` delimita os módulos e o impacto técnico quando necessário.
2. `database` cuida das migrations e Prisma. `integrations` verifica o contrato externo. `nestjs` implementa os casos de uso no servidor.
3. `swagger` estabiliza os DTOs e gera o cliente uma vez. `nextjs` consome o resultado e valida o fluxo de uso. `devops` verifica ambientes, build e operação.
4. `qa` reproduz cenários. `reviewer` e `swagger-reviewer` reportam problemas em leitura. Encaminhe correções ao responsável e repita os testes afetados.
5. Entregue o resultado, decisões assumidas, comandos executados, limitações e riscos de implantação. Atualize documentação afetada sem criar seções vazias.
