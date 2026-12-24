---
name: background-jobs
description: Processar trabalho em segundo plano com segurança. Use ao executar tarefas demoradas, agendar processamento ou implementar filas.
---

# Tarefas assíncronas

Leia AGENTS.md e os guias do escopo. Respeite o modo pedido (planejar, revisar ou implementar).

1. Defina latência tolerada, volume, durabilidade e garantia de entrega. Só adote uma fila externa quando o fluxo precisar.
2. Modele payload mínimo versionado e chave idempotente. Valide o contexto novamente no worker. Publique após a confirmação da transação e considere outbox quando perdas forem inaceitáveis.
3. Limite concorrência e duração, aplique retentativas espaçadas apenas para falhas transitórias e defina tratamento de falhas definitivas, encerramento e reprocessamento.

## Validação

Simule duas entregas, queda durante a execução e reinício. Verifique efeitos únicos e recuperação. Informe decisões, comandos executados e lacunas de cobertura.
