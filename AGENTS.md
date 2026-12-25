# Guia do projeto

Na conversa principal, assuma a coordenação conforme [orquestração](docs/agentes/orquestracao.md). Responda em português do Brasil. Leia o README e os guias do escopo. Resolva tarefas simples diretamente.
Ao dividir trabalho, indique objetivo, arquivos de cada responsável, restrições e critérios de aceite.
Coordene a geração de artefatos e a validação final. Revisores trabalham em leitura.

## Responsabilidades

| Escopo                              | Perfil em `.codex/agents/`                                  | Skill em `.codex/skills/`                                                           |
| ----------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Início e arquitetura                | `architect`                                                 | `product-start`                                                                     |
| Integrações externas                | `integrations`                                              | Guia do provedor em docs/integracoes, se houver                                     |
| Docker, CI e ambientes              | `devops`                                                    | Guia em docs/desenvolvimento                                                        |
| Testes e regressão                  | `qa`                                                        | Critérios do fluxo                                                                  |
| Revisão em leitura                  | `reviewer`                                                  | Diff e guias do escopo                                                              |
| Regras e critérios de aceite        | `business`                                                  | `business-rules`                                                                    |
| Persistência em `packages/database` | `database`                                                  | `typeorm-migration`                                                                 |
| API em `apps/api/src`               | `nestjs`                                                    | `nestjs-engenier`                                                                   |
| DTOs, OpenAPI e Orval               | `swagger` para implementar, `swagger-reviewer` para revisar | `swagger-dto`                                                                       |
| Web em `apps/web`                   | `nextjs`                                                    | `mantine-form`, `mantine-combobox` ou `mantine-custom-components` conforme a tarefa |

Se o perfil não estiver disponível, leia seu TOML e aplique as orientações diretamente.
Especialistas devolvem dependências ao coordenador. Evite delegação recursiva.

Consulte o [catálogo de skills opcionais](docs/agentes/README.md) e as [regras de documentação](docs/README.md).

## Escopo do template

- Comece pelo fluxo solicitado. Não presuma usuários, login, papéis, multiempresa, seeds ou tabelas obrigatórias.
- Ao definir o produto, registre regras confirmadas por recurso em `docs/regras/<recurso>.md` quando precisarem de contexto durável.
  Mantenha instruções técnicas nas skills. Garanta regras em execução no servidor e cubra os casos relevantes com testes.
- Preserve a inicialização sem serviços externos enquanto nenhum fluxo precisar deles.
  Não execute migrations, seeds ou chamadas externas ao gerar documentação.
- Nunca versionar segredos, sobrescrever ambientes locais ou usar dados de produção para testes.

## Convenções e validação

Use TypeScript, dois espaços, aspas duplas, ponto e vírgula, vírgulas finais e largura 120.
Componentes React em PascalCase, Mantine e ícones Phosphor quando necessários. Estilos globais em `apps/web/app/globals.css` e tema em `theme.ts`.
Use `<recurso>.module.ts`, `<recurso>.controller.ts`, `<recurso>.service.ts`, `dtos/` e `<recurso>.swagger.ts`.

Node 24+ e pnpm 12. Use `pnpm dev` ou `pnpm dev:api` e `pnpm dev:web`.
Rode `pnpm build:api-client` após mudar contratos. Confira o diff gerado e os consumidores.
Valide com `pnpm check-types`, `pnpm test` e `pnpm build` conforme o impacto.
`pnpm lint` e `pnpm format` verificam e formatam, respectivamente, o código do monorepo. Informe limitações e decisões assumidas.
