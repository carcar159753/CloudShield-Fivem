# Relatórios e análise pela Staff

## Conteúdo recomendado

Um relatório de inspeção deve apresentar, quando coletados:

- Identificador da inspeção e horário da coleta.
- Versão do Scanner.
- Estado geral da execução.
- Arquivos e processos relacionados aos indicadores.
- Caminhos completos, quando disponíveis.
- Hash SHA-256, quando calculado.
- Categoria e justificativa de cada indicador.
- Nível de classificação e fatores considerados.
- Diretórios ignorados, erros de acesso e limites atingidos.

## Como interpretar

A Staff deve avaliar a evidência no contexto. Um alerta baseado somente no nome do arquivo ou em uma string deve ser tratado com cautela.

Uma correspondência exata de hash com um IOC conhecido é mais específica, mas ainda deve ser analisada junto com o contexto da inspeção e a confiabilidade da origem do indicador.

## Decisão

O relatório é material de apoio. A decisão disciplinar pertence à equipe responsável, seguindo as regras publicadas da comunidade e permitindo revisão quando necessário.

Não realizar banimento automático com base apenas no resultado do Scanner.
