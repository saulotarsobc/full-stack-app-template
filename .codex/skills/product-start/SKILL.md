---
name: product-start
description: Transformar uma ideia em primeiro fluxo entregável. Use ao iniciar um produto, organizar o escopo de um MVP ou preparar um projeto recém-clonado.
---

# Início do produto

Leia AGENTS.md e os guias do escopo. Respeite o modo pedido (planejar, revisar ou implementar).

1. Identifique o público, o problema e o resultado observável do primeiro fluxo. Consulte README, AGENTS e docs existentes antes de perguntar. Agrupe apenas dúvidas que alterem o escopo.
2. Use $business-rules para separar decisões confirmadas e hipóteses. Defina a menor entrega vertical, exclusões, dependências, critérios e sequência. Registre regras duráveis em docs/regras e decisões relevantes conforme docs/README.md.
3. Para implementação em clone novo, confira o estado do Git, execute pnpm init:app --dry-run com os parâmetros acordados e revise o plano antes de aplicar. Preserve ambientes e rode pnpm install após renomear. Em planejamento, apenas entregue o plano.

## Validação

Demonstre um caminho completo pela web e API. Confira quais serviços são indispensáveis e liste as decisões ainda abertas. Informe decisões, comandos executados e lacunas de cobertura.
