# Template fullstack

NestJS e Next.js com Mantine, TypeScript, pnpm e Turborepo. A página inicial consulta `GET /health` pelo cliente Orval.
O primeiro uso dispensa Docker, arquivos `.env`, migrations e credenciais.

## Personalizar um clone novo

Na raiz, com Node.js 24+ e pnpm 12, execute `pnpm init:app` (ou `pnpm run setup`). O comando `pnpm setup` é reservado pelo pnpm.
Escolha o nome, o identificador, as portas e os serviços locais. Simule primeiro com `--dry-run`.
Para simular sem a instalação automática do pnpm, use `node scripts/setup.mjs --dry-run`. Para automatizar, use por exemplo

```sh
pnpm init:app --yes --name "Gestão de Obras" --slug gestao-obras --api 4100 --web 4101 --database
```

O assistente atualiza os workspaces, lockfile, metadados, guias, portas e nomes de volumes. A instalação atualiza os links locais.
Cria os arquivos de ambiente ausentes e preserva os existentes. Confira divergências indicadas antes de iniciar.
Use `--redis` para selecionar Redis. Serviços não selecionados ficam em perfis opcionais do Compose.
A seleção prepara as URLs e o Compose, sem iniciar contêineres, importar módulos ou criar tabelas.
O assistente só aplica a configuração uma vez. Depois execute os comandos abaixo para instalar e iniciar.

## Começar

Use Node.js 24+ e pnpm 12 (versão fixada no `package.json`). Na raiz, execute

```sh
pnpm install
pnpm dev
```

Abra a [web](http://localhost:4001) e confira o estado da [API](http://localhost:4000/health).
O indicador testa apenas a resposta HTTP. Em desenvolvimento, consulte [Scalar](http://localhost:4000/docs)
ou [Swagger](http://localhost:4000/swagger). Para iniciar separadamente use `pnpm dev:api` e `pnpm dev:web`.

## Primeira funcionalidade

1. Defina o fluxo e os critérios de aceite. O [guia dos agentes](AGENTS.md) indica os especialistas e as skills.
   Para começar com o Codex, peça por exemplo “Use $business-rules para especificar o primeiro fluxo de reservas e identificar as decisões em aberto”.
2. Crie o módulo em `apps/api/src/<recurso>/` e registre-o em `AppModule`. Adicione persistência e controle de acesso quando exigidos pelo fluxo.
3. Documente os DTOs e operações. Execute `pnpm build:api-client` e confira o contrato em `packages/api-client/openapi.json`.
   O cliente em `packages/api-client/src/generated/` é gerado automaticamente. O retorno já é o corpo da resposta.
4. Substitua o conteúdo de `apps/web/app/page.tsx` pelo primeiro fluxo. Ajuste o título em `layout.tsx` e o tema em `apps/web/theme.ts`.
   Consulte o [catálogo de recursos](docs/agentes/README.md) para escolher as skills sob demanda.

## Configuração opcional

Copie apenas os `.env.example` necessários para `.env` no mesmo diretório, preservando configurações existentes.

| Arquivo | Uso |
| --- | --- |
| `apps/api/.env` | `PORT`, `CORS_ORIGINS` separadas por vírgula e `ENABLE_DOCUMENTATION`. Em produção configure as origens explicitamente. |
| `apps/web/.env` | `NEXT_PUBLIC_API_URL` para alterar o endereço público da API. |
| `packages/database/.env` | `DATABASE_URL` para os comandos de banco. |

### PostgreSQL

O Compose local usa a imagem oficial `postgres:18.7-trixie`, porta `5432` em loopback e um volume exclusivo em `/var/lib/postgresql`.
A conexão de desenvolvimento é `postgresql://dev:dev@127.0.0.1:5432/dev`. Essas credenciais são apenas para uso local.
Se já tiver arquivos `.env`, confira a URL nos dois workspaces. O assistente preserva os arquivos existentes.
Use um banco novo para cada aplicação. A troca de imagem não converte dados nem reutiliza volumes de outros bancos.
O Compose usa volumes por projeto e portas locais. Para executar projetos em paralelo, escolha portas distintas e ajuste as URLs.

1. Execute `docker compose up -d --wait database` e configure `packages/database/.env`.
2. Execute `pnpm migrate:create CreateCustomers` na raiz, trocando `CreateCustomers` pelo nome da migration.
   O comando cria `packages/database/typeorm/migration/<timestamp>-CreateCustomers.ts` sem conectar ao banco.
   Implemente `up` e `down` no arquivo gerado.
3. Confira o destino e execute `pnpm migrate:up`. O TypeORM aplica as mudanças e o Prisma introspecta o banco e gera o cliente.
   Revise e versione a migration e o schema atualizado. `pnpm migrate:down` reverte a última migration e pode remover dados.
4. Configure a mesma `DATABASE_URL` em `apps/api/.env` e importe `PrismaModule` em `AppModule` para usar `PrismaService`.

Veja as [convenções de banco](packages/database/AGENTS.md). O build normal gera o cliente a partir do schema versionado.

### Redis

Execute `docker compose up -d --wait redis`, defina `REDIS_URL` em `apps/api/.env` e importe `RedisModule` em `AppModule`.
Ao ativar integrações, mantenha a geração de contratos sem conexões externas. O gerador define `OPENAPI_GEN=true`.

## Verificar mudanças

| Comando | Resultado |
| --- | --- |
| `pnpm test` | Testes do assistente e da API em porta temporária |
| `pnpm check-types` | Verificação TypeScript dos quatro workspaces |
| `pnpm build` | Build dos pacotes e aplicações na ordem de dependência |
| `pnpm lint` e `pnpm format:check` | ESLint e Prettier sem alterar arquivos |
| `pnpm format` | Formatação do monorepo, exceto arquivos gerados |
| `pnpm test:e2e` | Testes em navegador após o build |

Veja [desenvolvimento e Docker](docs/desenvolvimento/README.md), [arquitetura](docs/arquitetura/README.md) e [documentação do produto](docs/README.md).
