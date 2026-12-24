---
name: authentication
description: Implementar identidade, sessão e encerramento. Use ao implementar login, logout, renovação de sessão ou integração de identidade.
---

# Autenticação

Leia AGENTS.md e os guias do escopo. Respeite o modo pedido (planejar, revisar ou implementar).

1. Confirme provedor, clientes web ou nativos e origem da conta. Prefira o provedor já adotado. Só modele credenciais locais se necessárias.
2. Defina duração, revogação, armazenamento e limites de tentativa. Use bibliotecas mantidas. Para sessão por cookie, aplique HttpOnly, Secure em produção, SameSite adequado e proteção CSRF. Não exponha segredos ao cliente ou logs.
3. Para JWT, valide emissor, audiência e expiração. Se houver refresh tokens, rotacione e detecte reuso. Implemente logout e invalidação no servidor. Não crie conta root padrão.

## Validação

Teste login inválido sem revelar conta, sessão expirada, renovação concorrente e acesso após sair. Informe decisões, comandos executados e lacunas de cobertura.
