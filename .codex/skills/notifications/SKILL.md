---
name: notifications
description: Entregar avisos com preferências e deduplicação. Use ao enviar e-mail, notificações internas ou mensagens por evento.
---

# Notificações

Leia AGENTS.md e os guias do escopo. Respeite o modo pedido (planejar, revisar ou implementar).

1. Confirme gatilho, destinatários, canais, preferências, idioma e conteúdo permitido. Identifique se a entrega precisa ser durável.
2. Separe a criação da mensagem do transporte. Defina chave de deduplicação por evento, canal e destinatário. Confirme o evento de negócio antes do envio.
3. Trate falhas temporárias com limite e registre o resultado sem dados pessoais desnecessários. Em desenvolvimento use transporte falso. Evite envio externo durante testes.

## Validação

Teste envio único após repetição, cancelamento, opt-out quando aplicável e falha no provedor. Informe decisões, comandos executados e lacunas de cobertura.
