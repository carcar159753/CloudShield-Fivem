# Modelo de detecção

## Princípio central

O CloudShield deve avaliar um conjunto de evidências contextualizadas. Um único nome de arquivo, string, extensão ou metadado não deve ser suficiente para concluir que existe cheat ou atividade maliciosa.

## Categorias de indicadores

| Categoria | Exemplos de evidência | Cuidado na interpretação |
|---|---|---|
| Nome e caminho | Nome associado a loader ou executor; localização incomum | Nomes podem ser legítimos, genéricos ou alterados |
| Hash | Correspondência SHA-256 com IOC conhecido | Só identifica exatamente o conteúdo comparado |
| Metadados | Datas, tamanho, versão e informações do arquivo | Metadados podem ser ausentes ou modificados |
| Assinatura | Editor e estado da assinatura digital | Arquivo sem assinatura não é automaticamente malicioso |
| Processo | Processo relacionado ao jogo ou ferramenta suspeita | Processos legítimos podem ter nomes e comportamentos parecidos |
| Módulos | Módulos carregados em processos relevantes | Acesso parcial e módulos legítimos podem gerar alertas |
| Conteúdo | Strings ou referências técnicas relevantes | Strings isoladas não provam execução ou intenção |

## Correlação

Quando disponível, o relatório deve relacionar:

1. Indicador encontrado.
2. Origem e caminho do dado.
3. Processo ou arquivo associado.
4. Hash e metadados coletados.
5. Outros indicadores que reforçam ou contradizem a hipótese.
6. Limitações da coleta.

A correlação aumenta a qualidade da análise, mas não transforma automaticamente um indicador em prova conclusiva.

## Classificação recomendada

- **Informativo:** dado contextual ou correspondência fraca.
- **Revisão:** um ou mais indicadores que merecem verificação humana.
- **Elevado:** múltiplos indicadores independentes e coerentes que justificam investigação prioritária.

A classificação deve explicar quais evidências contribuíram para o nível atribuído. Não usar pontuação opaca sem justificativa.

## Resposta operacional

O resultado do Scanner deve orientar a Staff a revisar evidências, solicitar esclarecimentos e comparar informações. Não deve aplicar banimento automático nem apagar arquivos.
