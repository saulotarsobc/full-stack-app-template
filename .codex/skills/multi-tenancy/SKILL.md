---
name: multi-tenancy
description: Isolar dados de organizações no mesmo produto. Use ao definir isolamento de empresas, contas ou workspaces em uma aplicação multi-tenant.
---

# Isolamento entre organizações

Leia AGENTS.md e os guias do escopo. Respeite o modo pedido (planejar, revisar ou implementar).

1. Compare banco separado, schema ou coluna de escopo conforme isolamento, custo e operação. Documente a decisão e como tratar dados existentes.
2. Resolva a organização por vínculo validado no servidor. No modelo compartilhado, inclua o escopo nos filtros, relações e chaves únicas que só valem dentro da empresa.
3. Inclua a organização nas chaves de cache, arquivos, eventos, tarefas e logs permitidos. Planeje o preenchimento dos vínculos antes de impor restrições obrigatórias.

## Validação

Teste leitura, gravação, contagem e exportação cruzadas e mudança de organização com cache ativo. Informe decisões, comandos executados e lacunas de cobertura.
