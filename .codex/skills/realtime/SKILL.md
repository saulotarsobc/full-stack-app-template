---
name: realtime
description: Atualizar a interface por eventos autorizados. Use ao implementar atualizações em tempo real via SSE, WebSocket ou assinatura de eventos.
---

# Tempo real

Leia AGENTS.md e os guias do escopo. Respeite o modo pedido (planejar, revisar ou implementar).

1. Escolha polling, SSE ou WebSocket pela frequência, direção dos dados e suporte de infraestrutura. Mantenha uma leitura inicial por HTTP.
2. Defina eventos versionados com identificador e ordem. Autorize conexão e assinatura de cada canal. Reavalie acessos após expiração e revogação.
3. Publique após confirmar o estado, trate reconexão com atraso progressivo e ressincronize eventos perdidos. Remova assinantes ao desmontar a tela.

## Validação

Teste reconexão, evento duplicado, aba em segundo plano e tentativa de assinatura de outro escopo. Informe decisões, comandos executados e lacunas de cobertura.
