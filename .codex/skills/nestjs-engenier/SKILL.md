---
name: nestjs-engenier
description: Criar ou refatorar módulos NestJS, implementar casos de uso e integrar contratos da API com Next.js neste monorepo.
---

Leia `AGENTS.md`. Parta do comportamento solicitado. Se houver decisões de domínio, consulte `business-rules`.
Inspecione serviços e consumidores antes de alterar o contrato.

- Em `apps/api/src/<recurso>/` mantenha o controller focado em HTTP e o serviço responsável pelas regras.
  Registre o módulo em `AppModule`. Valide entradas com DTOs e class-validator. Use exceções HTTP adequadas sem expor detalhes internos.
- Para dados persistentes, aplique `typeorm-migration` e consuma Prisma via `@fullstack-app/database`.
  Importe PrismaModule ou RedisModule apenas quando necessários. Mantenha o gerador de OpenAPI independente de serviços externos.
- Para DTOs e Swagger siga `swagger-dto`. O coordenador encaminha implementação a `swagger` ou revisão a `swagger-reviewer`.
  Regenere com `pnpm build:api-client` e confira rotas, status, tipos e alterações incompatíveis.
- Em `apps/web/app/` consuma `@fullstack-app/api-client`. O mutator já retorna o corpo da resposta.
  Preserve a tipagem, trate falhas e separe componentes interativos dos acessos exclusivos do servidor.
- Teste o caminho principal e falhas pertinentes. Confira `pnpm test` e `pnpm check-types`.
  Relate contratos alterados, dependências de ambiente e o que não foi validado.
