---
name: swagger-dto
description: "Criar e revisar DTOs NestJS e arquivos *.swagger.ts deste projeto, com contratos específicos por finalidade e validação do OpenAPI e dos tipos TypeScript gerados pelo Orval."
---

# DTOs e Swagger do Conect Hub

Para revisão sem alterações, use `swagger-reviewer`, definido em
`.codex/agents/swagger-reviewer.toml`: apenas leitura e relatório na conversa,
sem gerar arquivos ou executar builds. O agente principal encaminha o relatório
ao `swagger` para implementar somente quando o pedido incluir correções.
Para criação e adequação, use `swagger`, definido em `.codex/agents/swagger.toml`.
Se já estiver atuando no papel escolhido, execute sem delegação recursiva.
Leia o `AGENTS.md` da raiz e as instruções locais do escopo.

## Regras obrigatórias do usuário

- Nomeie a classe com o nome do módulo em PascalCase + `Swagger`: `auth` →
  `AuthSwagger`, `users` → `UsersSwagger`. Use `static readonly tag` e um método
  estático por operação, retornando `applyDecorators(...)`, em `<modulo>.swagger.ts`.
- Use `@ApiTags(AuthSwagger.tag)` e `@AuthSwagger.login()` no controller. Os
  decorators funcionais do NestJS, incluindo `@HttpCode`, guards e interceptors,
  continuam no controller; as anotações das operações ficam no arquivo Swagger.
- Cada `ApiOperation` deve ter `summary` e `description`, em português, descrevendo
  a operação real. Evite descrições genéricas repetidas para operações diferentes.
- Crie um DTO para cada finalidade, em arquivo próprio em
  `apps/api/src/<modulo>/dto/`. Separe body, query e respostas quando representarem
  contratos distintos; nomeie classes e arquivos pela operação/finalidade.
- Não reutilize DTOs entre diferentes tipos de resposta, mesmo que hoje tenham os
  mesmos campos. Por exemplo, login e refresh devem ter `AuthLoginResponseDto` e
  `AuthRefreshResponseDto`; não um único `AuthTokensResponseDto` para ambos.
  Também não use DTO de entrada como DTO de saída.
  A composição com um DTO aninhado de domínio idêntico é permitida quando sua
  finalidade também é a mesma; isso não autoriza compartilhar DTOs de respostas distintas.
- Não use aliases ou herança apenas para disfarçar o reaproveitamento de contratos
  distintos. Cada DTO de resposta deve poder evoluir de acordo com sua finalidade.
- Toda propriedade de DTO deve declarar `ApiProperty` ou `ApiPropertyOptional` com
  **`description`, `type` e `example` explícitos**. O exemplo deve ser compatível
  com o tipo, enum, formato e validação reais; use valores fictícios sem segredos.
- Use `ApiPropertyOptional` para campos que podem ser omitidos, não apenas por
  aceitarem `null`. Campos obrigatórios que aceitam `null` usam `ApiProperty` com
  `nullable: true` e o tipo explícito.

Exemplo de operação:

```ts
export class AuthSwagger {
  static readonly tag = "Auth";

  static login() {
    return applyDecorators(
      ApiOperation({
        summary: "Login",
        description: "Autentica o usuário e retorna access + refresh tokens",
      }),
      ApiOkResponse({ description: "Tokens emitidos com sucesso", type: AuthLoginResponseDto }),
    );
  }
}
```

Exemplo de propriedade em um DTO de resposta:

```ts
@ApiProperty({
  description: "Identificador do usuário autenticado",
  type: Number,
  example: 42,
})
id: number;
```

Os exemplos mostram a estrutura; confirme autenticação, status e demais respostas
da operação real antes de implementá-la. Para arrays e objetos aninhados, declare
o tipo concreto (por exemplo, `type: [ItemResponseDto]`) e um exemplo com essa forma.

## Inspeção e implementação

1. Inspecione controller, service, DTOs, validação, transformação, guards,
   interceptors e tratamento de erros. Não infira o retorno apenas pelo nome do método.
2. Identifique os contratos específicos de cada operação e os consumidores existentes.
   Em revisão, apresente divergências com arquivo/linha e impacto no client;
   em criação/correção, implemente apenas o escopo solicitado.
3. Use classes de DTO com metadata de runtime. Preserve enums, literais, tipos
   aninhados e arrays, sem substituir contratos conhecidos por `any`, `object` ou
   schemas vazios. Para dicionários realmente dinâmicos, modele o tipo dos valores.
4. Confira body, path/query, headers, formatos, obrigatoriedade, nullable, status,
   erros e content-types reais. Diferencie arrays de envelopes paginados, JSON de
   binários e 200/201 de 204 sem corpo. Documente multipart quando houver upload.
5. Confira o esquema de segurança usado pelo gerador (`JWT` atualmente) e os
   decorators compostos de autenticação. Não atribua cookies ou CSRF dos frontends
   à API NestJS sem evidência de que a rota os exige.
6. Preserve `operationId` e nomes públicos de schemas quando o contrato não mudar.
   Ao introduzir DTOs específicos, confira os novos schemas/exports e atualize os
   consumidores afetados. Não esconda impacto de renomeações com casts no frontend.

Módulos antigos podem ter `dtos/`, DTOs compartilhados ou múltiplas classes num arquivo.
Esses exemplos não anulam as regras acima. Em uma adequação solicitada, mova os DTOs
em escopo para `dto/`, separe os contratos e atualize imports. Não migre módulos
inteiros alheios ao pedido. Não altere comportamento funcional apenas para satisfazer
uma anotação e não imponha validadores de entrada aos DTOs de saída sem necessidade.

## Validação do OpenAPI e Orval

- Leia `packages/api-client/scripts/generate-openapi.ts`, `orval.config.ts` e
  `src/axios.mutator.ts` antes de mudar o pipeline. O mutator retorna `response.data`;
  não adicione um envelope `data` ou `AxiosResponse` ao contrato por isso.
- Após alterações de contrato, execute da raiz `pnpm build:api-client`: gera
  `packages/api-client/openapi.json`, executa Orval e compila o pacote.
- Nunca edite manualmente o JSON ou `packages/api-client/src/generated/*`.
- Inspecione o diff das operações e schemas afetados no JSON: IDs únicos, `$ref`
  resolvidos, schemas concretos, required/nullable, enums e formatos corretos.
  Confirme `summary`/`description` nas operações e descriptions/examples nas propriedades.
- Confira as assinaturas e tipos produzidos pelo Orval, inclusive parâmetros,
  unions, retorno, upload e download. Geração bem-sucedida não prova fidelidade.
  A configuração atual gera enums como unions literais. O gerador não define uma
  fábrica própria de operationId: renomear controller/método pode mudar exports.
- Execute `pnpm --filter @provedor-conect/api check-types` e as verificações dos
  consumidores afetados; use `pnpm check-types` se o impacto cruzar workspaces.
  Adicione testes de contrato direcionados quando um risco real justificar.
- Use o fluxo `OPENAPI_GEN` existente; não teste documentação em produção ou contra
  IXC/Opa reais. Preserve alterações locais de outros trabalhos.
- Em revisão sem edição, reporte a evidência e limitações dos artefatos inspecionados.
  Na entrega de mudanças, informe operações/DTOs afetados, impacto no frontend,
  geração e verificações efetivamente executadas, falhas e pendências.
