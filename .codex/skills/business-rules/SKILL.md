---
name: business-rules
description: Definir ou revisar regras de negócio e critérios de aceite ao iniciar um produto, adicionar um fluxo, decidir permissões ou modelar mudanças de estado.
---

Leia o pedido e procure regras do recurso em `docs/regras/`, testes, serviços e contratos.
Separe decisões confirmadas, comportamento observado e dúvidas. Mostre conflitos com exemplos.
Pergunte apenas se uma decisão pendente afetar materialmente os dados, o acesso ou o resultado esperado.

Para cada ação relevante, descreva quem pode agir, pré-condições, entrada, resultado e falhas.
Considere repetição, concorrência e efeitos externos quando puderem mudar o resultado.
Expresse os critérios como situação inicial, ação e consequência observável, incluindo uma recusa se aplicável.

- Um cadastro não implica autenticação. Se o fluxo precisar de identidade, confirme a origem das contas e como se inicia a sessão.
- Se houver autorização, mapeie ação, recurso e alcance. Só proponha grupos, permissões persistidas ou conta inicial quando necessários.
  Não gere credenciais padrão ou seeds automáticos. Teste a negativa diretamente na API.
- Se precisar de persistência, identifique invariantes, unicidade e relações antes de solicitar uma migration.
  Se o estado puder ser obtido de outra fonte, explique por que armazená-lo localmente.

Em planejamento, devolva a especificação. Na implementação, registre decisões duráveis em `docs/regras/<recurso>.md`,
vincule-as aos testes e aplique as invariantes no serviço ou banco responsável.
Exemplos e sugestões não se tornam requisitos de outros produtos.
