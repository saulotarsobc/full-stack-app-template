---
name: audit-log
description: Rastrear mudanças relevantes com privacidade. Use ao registrar histórico auditável de ações, autoria ou mudança de estado.
---

# Auditoria

Leia AGENTS.md e os guias do escopo. Respeite o modo pedido (planejar, revisar ou implementar).

1. Identifique eventos exigidos, quem pode consultar, retenção e campos sensíveis. Diferencie trilha durável e diagnóstico HTTP.
2. Registre instante UTC, ator, operação, recurso, resultado e requestId. Use lista permitida de campos alterados, sem credenciais ou corpos completos.
3. Para mudanças que exigem auditoria atômica, grave no mesmo limite transacional ou use outbox. Restrinja alterações e consulta à trilha. Defina política para falhas e tentativas recusadas.

## Validação

Teste rollback, ocultação de dados, duplicidade e leitura por usuário sem permissão. Informe decisões, comandos executados e lacunas de cobertura.
