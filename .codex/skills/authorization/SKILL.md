---
name: authorization
description: Modelar acessos por ação, recurso e contexto. Use ao restringir operações ou configurar políticas, grupos e permissões.
---

# Autorização

Leia AGENTS.md e os guias do escopo. Respeite o modo pedido (planejar, revisar ou implementar).

1. Liste ação, recurso, titular e escopo numa matriz de decisões. Use a identidade verificada pelo servidor. Evite tabelas de papéis para uma regra simples de propriedade.
2. Aplique guard ou política antes da ação e restrinja a consulta ao escopo permitido, inclusive em buscas por ID, contagens, exportações e operações em lote. Negue por padrão nas áreas protegidas.
3. Diferencie ausência de identificação de acesso insuficiente. Combine o tratamento de recursos invisíveis com o contrato. Reflita o resultado na interface sem depender dela para proteger dados.

## Validação

Teste a matriz diretamente na API com dois titulares, permissão revogada e identificador de terceiro. Informe decisões, comandos executados e lacunas de cobertura.
