# Documentação do produto

Consulte a [orquestração](agentes/orquestracao.md), o [mapa técnico](arquitetura/README.md) e o [guia local](desenvolvimento/README.md).
Mantenha cada decisão em uma fonte e referencie-a nos demais documentos. Crie os documentos abaixo somente quando houver conteúdo.

| Caminho | Quando atualizar | Conteúdo mínimo |
| --- | --- | --- |
| `regras/<recurso>.md` | Mudança de comportamento | Ator, condição, resultado, exceção e teste que comprova a regra |
| `decisoes/NNNN-<assunto>.md` | Escolha relevante ou difícil de reverter | Estado, data, contexto, alternativas, decisão e consequências |
| `integracoes/<provedor>.md` | Adoção ou mudança de contrato externo | Versão, fonte, variáveis sem valores, limites, falhas, reprocessamento e testes |
| `arquitetura/` | Mudança nas fronteiras | Responsáveis, fluxo de dados e dependências |
| `desenvolvimento/` | Mudança no ambiente ou validação | Comando, pré-requisito e resultado esperado |

Ao substituir uma decisão, marque a antiga como superada e vincule a sucessora. Não registre segredos ou dados reais.
