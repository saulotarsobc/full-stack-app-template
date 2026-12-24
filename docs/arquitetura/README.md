# Arquitetura inicial

A página inicial em `apps/web` executa no servidor e consulta a API via cliente gerado. `API_URL` define o destino privado em execução e `NEXT_PUBLIC_API_URL` fornece a alternativa pública. O navegador nunca deve receber segredos.
A API valida as entradas e aplica as regras. Cada resposta recebe `x-request-id`. Erros HTTP incluem `statusCode`, `message` e `requestId`. A API registra a rota, duração e status, sem corpo nem query string.

Durante o build, `packages/database` gera o cliente Prisma localmente. A API fornece os controllers ao gerador OpenAPI. O Orval gera o cliente e a web consome seus tipos. Não faça I/O externo ao construir módulos usados nessa geração.

PostgreSQL e Redis são opcionais. Ative os módulos somente quando um fluxo depender deles. Decida isolamento, identidade e autorização conforme o produto.
