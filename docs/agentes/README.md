# Catálogo de recursos opcionais

Consulte o [protocolo](orquestracao.md) e o [mapa de especialistas](../../AGENTS.md). Selecione a skill pelo fluxo solicitado. Dependências, infraestrutura e tabelas entram quando o fluxo exigir.

| Skill | Exemplo de pedido |
| --- | --- |
| [`$product-start`](../../.codex/skills/product-start/SKILL.md) | Planeje o primeiro fluxo de reservas de uma sala. |
| [`$authentication`](../../.codex/skills/authentication/SKILL.md) | Adicione login pelo provedor que já usamos. |
| [`$authorization`](../../.codex/skills/authorization/SKILL.md) | Restrinja a alteração de um registro ao responsável. |
| [`$multi-tenancy`](../../.codex/skills/multi-tenancy/SKILL.md) | Separe os registros de cada empresa. |
| [`$audit-log`](../../.codex/skills/audit-log/SKILL.md) | Registre o histórico de alterações de preço. |
| [`$file-storage`](../../.codex/skills/file-storage/SKILL.md) | Adicione anexos privados a uma solicitação. |
| [`$notifications`](../../.codex/skills/notifications/SKILL.md) | Avise a pessoa responsável quando o pedido estiver pronto. |
| [`$background-jobs`](../../.codex/skills/background-jobs/SKILL.md) | Processe importações grandes fora da requisição HTTP. |
| [`$realtime`](../../.codex/skills/realtime/SKILL.md) | Mostre mudanças de andamento em tempo real. |
| [`$crud`](../../.codex/skills/crud/SKILL.md) | Crie cadastro e edição de fornecedores sem exclusão. |
| [`$data-table`](../../.codex/skills/data-table/SKILL.md) | Liste pedidos com filtro por situação e data. |
| [`$app-shell`](../../.codex/skills/app-shell/SKILL.md) | Crie navegação lateral para as áreas existentes. |
