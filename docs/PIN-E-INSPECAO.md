# PIN e fluxo de inspeção

## Finalidade

O PIN vincula uma sessão de inspeção a uma solicitação iniciada pela equipe responsável. Ele não substitui a autorização do usuário nem deve ser tratado como prova de que uma inspeção foi concluída.

## Validade

O prazo definido para os novos PINs é de **60 minutos (1 hora)**.

O site e o cliente devem apresentar o tempo restante com base no horário de expiração informado pela API. O cronômetro é uma indicação visual; a API é a autoridade para aceitar ou rejeitar o PIN.

## Regras esperadas

- PIN expirado não deve iniciar uma nova inspeção.
- Um novo PIN deve substituir ou invalidar o anterior, conforme a regra aplicada pela API.
- O cliente deve tratar respostas de PIN inválido, expirado ou já utilizado.
- O relógio exibido no navegador não deve ser considerado mecanismo de segurança.
- A validade efetiva deve ser conferida no servidor.

## Fluxo resumido

1. A Staff inicia uma solicitação de inspeção.
2. O sistema gera um PIN e informa sua expiração.
3. O PIN é apresentado ao usuário que executará o Scanner.
4. O cliente envia o PIN à API para validação.
5. A inspeção autorizada coleta os indicadores previstos.
6. O relatório é enviado ao serviço responsável.
7. A Staff analisa as evidências e as limitações registradas.

## Observação de versão

A configuração de 1 hora foi definida para os novos PINs na atualização documentada em 12/12/2026. PINs emitidos anteriormente podem conservar a validade original registrada no momento da emissão.
