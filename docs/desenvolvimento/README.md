# Desenvolvimento e operação

Consulte o [início rápido](../../README.md). Não reutilize um banco existente para validar o setup.
Para testar como no CI, execute `pnpm build`, `pnpm lint`, `pnpm format:check`, `pnpm check-types` e `pnpm test`.
Instale o navegador com `pnpm exec playwright install chromium` e execute `pnpm test:e2e` após o build.
Os testes iniciam os artefatos locais nas portas 43120 e 43121. Para usar Chrome instalado, defina `PW_CHANNEL=chrome`.
O workflow de PR verifica também se houve alteração não versionada no cliente gerado.

## Imagens

Use a raiz como contexto. Cada alvo usa somente os artefatos necessários para execução.

```sh
docker build --target api -t projeto-api .
docker build --target web -t projeto-web .
docker network create projeto-local
docker run --rm --network projeto-local --name projeto-api -p 127.0.0.1:4000:4000 -e CORS_ORIGINS=http://localhost:4001 projeto-api
```

Em outro terminal, execute

```sh
docker run --rm --network projeto-local -p 127.0.0.1:4001:4001 -e API_URL=http://projeto-api:4000 projeto-web
```

Acesse a web e confira `/health` na API. Em produção ajuste as origens, injete variáveis no ambiente de execução e use tags imutáveis. O build não executa migrations. Para reverter, restaure imagens compatíveis com o schema implantado.
