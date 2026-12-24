---
name: data-table
description: Montar tabelas com filtros e paginação estáveis. Use ao listar registros com busca, filtros, ordenação ou paginação no Next.js e Mantine.
---

# Listagem de dados

Leia AGENTS.md e os guias do escopo. Respeite o modo pedido (planejar, revisar ou implementar).

1. Confira tipos, parâmetros e metadados do cliente gerado. Escolha paginação local só para coleções pequenas e completas. Caso contrário, aplique filtros e ordenação no servidor com desempate estável.
2. Mantenha estado navegável na URL, limite tamanho de página, reinicie a página ao filtrar e descarte respostas antigas. Preserve parâmetros ao abrir e voltar do detalhe.
3. Use tabela semântica com cabeçalhos e ordenação acessível. Diferencie carregamento, vazio, filtro sem resultado e erro recuperável. Garanta leitura em tela estreita.

## Validação

Teste voltar e avançar, respostas fora de ordem, última página após remoção e navegação por teclado. Informe decisões, comandos executados e lacunas de cobertura.
