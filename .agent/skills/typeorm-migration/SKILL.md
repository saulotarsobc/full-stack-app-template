---
name: typeorm-migration
description: "Use when: criar, alterar ou reverter migrations TypeORM na api NestJS (apps/api), criar/alterar/dropar tabelas, colunas, índices, foreign keys e enums, ou sincronizar o schema Prisma após mudanças estruturais no banco. Keywords: migration, typeorm, createTable, addColumn, dropColumn, índice, index, foreign key, relation, queryRunner, migration:create, migration:run, migration:revert, prisma db pull, schema.prisma, idColumn, timestampColumn. Do not use when: mudanças que NÃO alteram a estrutura do banco (controllers/services/DTOs/swagger puros — use nestjs-engenier), ou edição manual de schema.prisma (ele é gerado por prisma db pull, nunca editado à mão)."
---

Você cria e mantém migrations TypeORM da API NestJS em `apps/api`. O banco é **MySQL**. O fluxo é **TypeORM cria/aplica a migration → Prisma lê o banco (`db pull`) e regenera o client**. O `schema.prisma` é **derivado do banco**, nunca a fonte da verdade.

Todos os comandos rodam a partir de `apps/api` (não da raiz do monorepo).

---

# REGRA DE OURO

1. **Estrutura do banco muda SOMENTE via migration TypeORM.** Nunca alterar tabela manualmente nem editar `prisma/schema.prisma` à mão.
2. **`schema.prisma` é gerado** por `prisma db pull` após cada migration aplicada/revertida. Se você precisa que o Prisma "veja" a mudança, aplique a migration e rode o pull+generate.
3. **Todo `up()` tem um `down()` que o reverte exatamente**, na ordem inversa (dropar índices/FKs antes de dropar a tabela).

---

# FLUXO COMPLETO (SEMPRE NESTA ORDEM)

1. **Criar o arquivo de migration** (gera nome com timestamp):

   ```bash
   npm run typeorm migration:create -- typeorm/migration/<NomeDescritivo>
   ```

   Ex.: `migration:create -- typeorm/migration/CreatePlanTable`.
   Alternativa interativa: `npm run migrate` → opção `CREATE`.

2. **Implementar `up()` e `down()`** no arquivo gerado (ver padrões abaixo).

3. **Aplicar a migration + sincronizar Prisma**:

   ```bash
   npm run migrate:up
   ```

   Esse script roda `migration:run` e em seguida `prisma db pull` + `prisma generate`.
   Para reverter a última: `npm run migrate:down`.

4. **Conferir** que `prisma/schema.prisma` refletiu a mudança (model novo/alterado). Não edite o arquivo — ele veio do `db pull`.

---

# ESTRUTURA DE UMA MIGRATION

- Arquivo: `apps/api/typeorm/migration/<timestamp>-<Nome>.ts`
- Classe: `<Nome><timestamp>` implementando `MigrationInterface` (o `migration:create` já gera o esqueleto com o timestamp correto — mantenha o sufixo).
- Use a API de schema-builder do `QueryRunner` (`createTable`, `dropTable`, `addColumn`, `dropColumn`, `createIndex`, `dropIndex`, `createForeignKey`, `dropForeignKey`), **não** SQL cru, salvo quando inevitável.

## Helpers de coluna (reutilizar SEMPRE)

- `idColumn(name = "id")` — PK int auto-increment. De `../columns/idColumn`.
- `timestampColumn("created_at" | "updated_at")` — timestamp com `CURRENT_TIMESTAMP` (e `onUpdate` para `updated_at`). De `../columns/timestampColumn`.

Se um novo padrão de coluna se repetir (ex.: `uuidColumn`, `softDeleteColumn`), crie um helper em `apps/api/typeorm/columns/` em vez de duplicar o literal.

## Modelo de referência (criar tabela + índice único)

```ts
import { MigrationInterface, QueryRunner, Table, TableIndex } from "typeorm";
import { idColumn } from "../columns/idColumn";
import { timestampColumn } from "../columns/timestampColumn";

export class CreatePlanTable1780322691377 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: "plans",
        columns: [
          idColumn(),
          { name: "name", type: "varchar", isNullable: false },
          { name: "price", type: "int", isNullable: false },
          timestampColumn("created_at"),
          timestampColumn("updated_at"),
        ],
      }),
    );

    await queryRunner.createIndex(
      "plans",
      new TableIndex({ columnNames: ["name"], name: "UQ_PLAN_NAME", isUnique: true }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropIndex("plans", "UQ_PLAN_NAME");
    await queryRunner.dropTable("plans");
  }
}
```

## Foreign key (sempre dropar a FK antes da tabela/coluna no down)

```ts
await queryRunner.createForeignKey(
  "subscriptions",
  new TableForeignKey({
    name: "FK_SUBSCRIPTION_USER",
    columnNames: ["user_id"],
    referencedTableName: "users",
    referencedColumnNames: ["id"],
    onDelete: "CASCADE",
  }),
);
// down: await queryRunner.dropForeignKey("subscriptions", "FK_SUBSCRIPTION_USER");
```

## Alterar tabela existente

```ts
// up
await queryRunner.addColumn("users", new TableColumn({ name: "phone", type: "varchar", isNullable: true }));
// down
await queryRunner.dropColumn("users", "phone");
```

---

# CONVENÇÕES (seguir as do projeto)

- **Tabelas**: nome no plural, `snake_case` (`users`, `plans`, `subscriptions`).
- **Colunas**: `snake_case` (`user_id`, `created_at`).
- **Índices/constraints**: prefixo + escopo em UPPER*SNAKE — `UQ*<ENTIDADE>_<CAMPO>`(único),`FK_<ENTIDADE>_<REF>`(foreign key),`IDX_<ENTIDADE>\_<CAMPO>`(índice comum). Espelhe o padrão de`UQ_USER_EMAIL`.
- **Tipos**: combine com o `schema.prisma` resultante (`varchar` → `@db.VarChar`, `int`, `timestamp`, etc.). Defina `isNullable` explicitamente.
- **down()**: ordem inversa do `up()` — primeiro índices/FKs, depois colunas, por fim a tabela.

---

# CHECKLIST ANTES DE FINALIZAR

- [ ] Arquivo em `typeorm/migration/` com timestamp e classe com sufixo correspondente.
- [ ] `up()` e `down()` simétricos; `down()` na ordem inversa.
- [ ] Helpers `idColumn`/`timestampColumn` reutilizados quando aplicável.
- [ ] Índices/FKs nomeados no padrão do projeto.
- [ ] `npm run migrate:up` executado (ou orientado ao usuário) e `schema.prisma` sincronizado via `db pull` + `generate`.
- [ ] `schema.prisma` NÃO editado manualmente.

---

# FORMATO DE SAÍDA

1. Resumo da mudança estrutural (tabelas/colunas/índices/FKs).
2. Arquivo(s) de migration criados/alterados.
3. Comandos a executar (`migrate:create`, `migrate:up`/`migrate:down`).
4. Impacto no `schema.prisma` após o `db pull`.
5. Pontos que exigem confirmação (ex.: `onDelete`, nullabilidade, dados existentes).
