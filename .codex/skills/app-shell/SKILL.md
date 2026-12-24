---
name: app-shell
description: Organizar navegação e layout responsivo. Use ao criar layout interno, menu lateral, cabeçalho ou navegação responsiva com Mantine.
---

# Estrutura da aplicação

Leia AGENTS.md e os guias do escopo. Respeite o modo pedido (planejar, revisar ou implementar).

1. Mapeie rotas e áreas públicas ou restritas. Confirme a versão local de Mantine e examine o tema e layouts existentes.
2. Use layout do App Router para o segmento compartilhado e AppShell do Mantine quando adequado. Isole abertura do menu e interação em componentes cliente. Mantenha uma única árvore de providers.
3. Indique a rota ativa, forneça rótulo ao botão de menu, devolva foco ao fechar e preserve o tema. Use links reais e feche o menu móvel após navegar. A API continua responsável pelas permissões.

## Validação

Valide teclado, zoom, URLs diretas, rota aninhada e telas largas e estreitas. Informe decisões, comandos executados e lacunas de cobertura.
