# Persistência opcional

O template começa apenas com generator e datasource. O build gera o Prisma Client sem conexão.
Use a skill `typeorm-migration` quando uma funcionalidade precisar de dados persistentes.

- Confira o destino de `DATABASE_URL` antes de qualquer escrita. Valide em PostgreSQL isolado.
- Use `timestamptz` para instantes. Quando houver `updated_at`, o helper inicializa o campo na inserção e uma
  função com trigger `BEFORE UPDATE` o atualiza no PostgreSQL. Siga o [modelo da skill](../../.codex/skills/typeorm-migration/SKILL.md).
- Uma responsabilidade por migration em `typeorm/migration/`, no máximo uma tabela criada por arquivo.
  Prefira QueryRunner e os helpers de `typeorm/columns/` quando compatíveis.
- Preserve migrations já aplicadas. Planeje reversão e explique operações com perda de dados.
  Não crie seeds de negócio por padrão.
- Use `pnpm migrate:up` na raiz para aplicar, introspectar e gerar. Confira o diff do schema e os tipos.
  Nunca rode `db pull` de outro produto para preencher o template. Não use Prisma Migrate ou db push.
