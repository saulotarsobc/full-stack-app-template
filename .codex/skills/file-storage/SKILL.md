---
name: file-storage
description: Integrar envio, leitura e remoção de arquivos. Use ao implementar upload, armazenamento, download ou exclusão de arquivos.
---

# Arquivos

Leia AGENTS.md e os guias do escopo. Respeite o modo pedido (planejar, revisar ou implementar).

1. Defina tipos, tamanho máximo, visibilidade, retenção e provedor. Use adaptador pequeno e dados de teste locais.
2. Autorize antes da transferência, valide tamanho e conteúdo real, gere chaves independentes do nome informado. Use armazenamento privado e URLs de curta duração quando necessário.
3. Associe metadados ao recurso correto. Trate envio parcial, falha ao salvar no banco, objetos órfãos e remoção. Use streaming para arquivos grandes.

## Validação

Teste tipo divergente, limite excedido, nome com caminho, leitura indevida e envio interrompido. Informe decisões, comandos executados e lacunas de cobertura.
