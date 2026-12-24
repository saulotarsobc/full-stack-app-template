---
name: typeorm-migration
description: "Use when: criar, alterar ou reverter migrations TypeORM no pacote packages/database usado pela API NestJS, criar/alterar/dropar tabelas, colunas, índices, foreign keys e enums, ou sincronizar o schema Prisma após mudanças estruturais no banco. Keywords: migration, typeorm, createTable, addColumn, dropColumn, índice, index, foreign key, relation, queryRunner, migration:create, migration:run, migration:revert, prisma db pull, schema.prisma, idColumn, timestampColumn. Do not use when: mudanças que NÃO alteram a estrutura do banco (controllers/services/DTOs/swagger puros — use nestjs-engenier), ou edição manual de schema.prisma (ele é gerado por prisma db pull, nunca editado à mão)."
---

Você cria e mantém migrations TypeORM em `packages/database`, usadas pela API NestJS em `apps/api`. O banco é **PostgreSQL**, com driver TypeORM `postgres` (`pg`). O fluxo é **TypeORM cria/aplica a migration → Prisma lê o banco (`db pull`) e regenera o client**. O `schema.prisma` é **derivado do banco**, nunca a fonte da verdade.

Execute os comandos abaixo a partir da raiz do monorepo; `pnpm --filter @fullstack-app/database` seleciona o pacote correto. O template começa sem tabelas. Em projetos existentes preserve os dados e o histórico.

Leia `packages/database/AGENTS.md` para as regras do especialista `database`, incluindo granularidade e preferência pelas APIs do TypeORM. Se já estiver atuando como esse especialista, execute o trabalho sem delegação recursiva.

---

# REGRA DE OURO

1. **Estrutura do banco muda SOMENTE via migration TypeORM.** Nunca alterar tabela manualmente nem editar `prisma/schema.prisma` à mão.
2. **`schema.prisma` é gerado** por `prisma db pull` após cada migration aplicada/revertida. Se você precisa que o Prisma "veja" a mudança, aplique a migration e rode o pull+generate.
3. **Migrations publicadas/aplicadas são imutáveis.** Não editar, excluir, renomear, reordenar ou consolidar migrations antigas, nem modificar helpers ou seeds que alterem sua execução, salvo solicitação explícita do usuário para essa exceção. Cada mudança de estrutura ou dados exige uma nova migration, com timestamp posterior ao da última migration existente.
4. **Atualizar não é recriar.** Preserve registros e históricos, implemente as transformações necessárias na nova migration e não use reset, remoção de volumes ou exclusão de entradas da tabela `migrations` para forçar reaplicação. Reiniciar o serviço de migrations do Compose executa apenas as pendentes.
5. Implemente o `down()` na ordem inversa das dependências e explicite limites de reversão: recriar uma coluna removida não recupera seus dados. Não execute rollback em produção apenas para testar.
6. **Uma responsabilidade por migration; no máximo uma tabela criada por arquivo.** Separe alterações em outras tabelas e backfills em migrations próprias, ordenadas por dependência. Índices e constraints da tabela criada podem acompanhá-la. Não reorganize migrations publicadas para aplicar essa regra retroativamente.
7. **Prefira as APIs de alto nível do TypeORM.** Evite `createQueryBuilder`, `queryRunner.query`, `dataSource.query`, `$queryRaw`/`$executeRaw` e SQL cru. Para schema, use a API do `QueryRunner`; para dados, use `EntityManager`/`Repository` quando houver metadata compatível. Justifique exceções com a limitação concreta da API e parametrize valores. Não presuma entidades registradas no datasource nem substitua o Prisma usado pela aplicação.

---

# FLUXO COMPLETO (SEMPRE NESTA ORDEM)

1. **Criar o arquivo de migration** (gera nome com timestamp):

   ```bash
   pnpm migrate:create CreatePlanTable
   ```

   Substitua `CreatePlanTable` pelo nome em PascalCase, sem caminho ou extensão.
   Confira que o timestamp gerado é posterior ao da última migration.

2. **Implementar `up()` e `down()`** no arquivo gerado (ver padrões abaixo).

3. **Aplicar a migration + sincronizar Prisma**:

   ```bash
   pnpm --filter @fullstack-app/database migrate:up
   ```

   Esse script roda `migration:run` e em seguida `prisma db pull` + `prisma generate`.
   Para reverter a última: `pnpm --filter @fullstack-app/database migrate:down`.

4. **Conferir** que `packages/database/prisma/schema.prisma` refletiu a mudança. Não edite o arquivo — ele veio do `db pull`. A introspecção lê o banco, não altera sua estrutura.

5. **Validar a atualização** em banco isolado que represente o schema anterior com dados existentes: aplique a nova migration, confira a preservação dos registros e teste as operações afetadas. Valide também a sequência completa em banco vazio. Sucesso apenas em banco novo não valida um deploy sobre produção. Verifique o diff para garantir que migrations publicadas e suas dependências não foram alteradas. Informe as migrations adicionadas e os ambientes efetivamente atualizados.

---

# ESTRUTURA DE UMA MIGRATION

- Arquivo: `packages/database/typeorm/migration/<timestamp>-<Nome>.ts`
- Classe: `<Nome><timestamp>` implementando `MigrationInterface` (o `migration:create` já gera o esqueleto com o timestamp correto — mantenha o sufixo).
- Use a API de schema-builder do `QueryRunner` (`createTable`, `dropTable`, `addColumn`, `dropColumn`, `createIndex`, `dropIndex`, `createForeignKey`, `dropForeignKey`), **não** SQL cru, salvo quando inevitável.

## Helpers de coluna (reutilizar SEMPRE)

- `idColumn(name = "id")` — PK int auto-increment. De `../columns/idColumn`.
- `timestampColumn("created_at" | "updated_at")` — `timestamptz` com `CURRENT_TIMESTAMP` apenas na inserção. De `../columns/timestampColumn`.

Se um novo padrão de coluna se repetir (ex.: `uuidColumn`, `softDeleteColumn`), crie um helper em `packages/database/typeorm/columns/` em vez de duplicar o literal.

## Atualização automática de `updated_at`

Toda tabela com `updated_at` deve atualizar o campo no PostgreSQL a cada `UPDATE`, inclusive via SQL direto.
Não dependa da aplicação ou do Prisma. Sem essa coluna, não crie a função nem o trigger.

- No mesmo `up()` que cria a tabela ou adiciona a coluna, crie a função `set_<tabela>_updated_at()` e depois
  o trigger `BEFORE UPDATE FOR EACH ROW`. Atribua `statement_timestamp()` a `NEW.updated_at` e retorne `NEW`.
  Use `queryRunner.query` para esse DDL porque o QueryRunner não oferece API para funções e triggers PostgreSQL.
- Em tabela existente, verifique se já há um trigger equivalente. Se faltar, use uma nova migration sem editar o histórico.
- No `down()`, remova primeiro o trigger e depois a função exclusiva criada pela migration, antes de remover a coluna
  ou a tabela. Não remova funções compartilhadas.

## Modelo de referência (criar tabela + trigger + índice único)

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

    await queryRunner.query(`
      CREATE FUNCTION set_plans_updated_at() RETURNS trigger AS $$
      BEGIN
        NEW.updated_at := statement_timestamp();
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql
    `);
    await queryRunner.query(`
      CREATE TRIGGER set_plans_updated_at
      BEFORE UPDATE ON plans
      FOR EACH ROW EXECUTE FUNCTION set_plans_updated_at()
    `);

    await queryRunner.createIndex(
      "plans",
      new TableIndex({ columnNames: ["name"], name: "UQ_PLAN_NAME", isUnique: true }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropIndex("plans", "UQ_PLAN_NAME");
    await queryRunner.query("DROP TRIGGER set_plans_updated_at ON plans");
    await queryRunner.query("DROP FUNCTION set_plans_updated_at()");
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
- [ ] Migrations publicadas/aplicadas e seus helpers/seeds preservados; nova migration com timestamp posterior ao da última existente.
- [ ] `down()` na ordem inversa, com limites de recuperação de dados documentados.
- [ ] Atualização sobre schema anterior com dados e sequência completa em banco vazio verificadas em ambientes isolados.
- [ ] Helpers `idColumn`/`timestampColumn` reutilizados quando aplicável.
- [ ] Se houver `updated_at`, valide no PostgreSQL que um `UPDATE` direto de outro campo, sem enviar datas,
      avança `updated_at` e preserva `created_at` (se existir). Teste também a reversão e a reaplicação.
- [ ] Índices/FKs nomeados no padrão do projeto.
- [ ] `pnpm --filter @fullstack-app/database migrate:up` executado (ou orientado ao usuário) e `schema.prisma` sincronizado via `db pull` + `generate`.
- [ ] `schema.prisma` NÃO editado manualmente.

---

# FORMATO DE SAÍDA

1. Resumo da mudança estrutural (tabelas/colunas/índices/FKs).
2. Arquivo(s) de migration criados/alterados.
3. Comandos a executar (`migrate:create`, `migrate:up`/`migrate:down`).
4. Impacto no `schema.prisma` após o `db pull`.
5. Pontos que exigem confirmação (ex.: `onDelete`, nullabilidade, dados existentes).
