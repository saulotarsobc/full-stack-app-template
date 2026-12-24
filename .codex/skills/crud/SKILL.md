---
name: crud
description: Entregar operações de cadastro da API à interface. Use ao implementar criação, consulta, edição ou remoção de registros em um fluxo fullstack.
---

# Cadastro completo

Leia AGENTS.md e os guias do escopo. Respeite o modo pedido (planejar, revisar ou implementar).

1. Liste somente as operações solicitadas. Defina obrigatoriedade, identidade, unicidade, filtros, concorrência e significado de excluir. Aplique $business-rules se necessário.
2. Para persistência, use $typeorm-migration. Implemente serviços e validação com $nestjs-engenier. Distinga campo omitido de nulo na atualização. Traduza conflitos de unicidade para o contrato HTTP.
3. Use $swagger-dto e pnpm build:api-client. Consuma os tipos e funções gerados na web. Combine $mantine-form e $data-table conforme o fluxo. Preserve dados do formulário em erros e confirme exclusões irreversíveis.

## Validação

Teste entrada inválida, duplicidade, registro ausente, atualização parcial e permissões pertinentes. Confira a lista após salvar. Informe decisões, comandos executados e lacunas de cobertura.
