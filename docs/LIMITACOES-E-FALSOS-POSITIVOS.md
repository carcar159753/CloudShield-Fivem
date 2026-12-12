# Limitações e falsos positivos

## Por que um alerta pode estar errado?

- Programas legítimos podem usar termos como loader, injector ou executor.
- Ferramentas de desenvolvimento e depuração podem carregar módulos ou acessar processos.
- Arquivos sem assinatura digital podem ser legítimos.
- Strings técnicas podem existir em bibliotecas sem que a funcionalidade correspondente seja utilizada.
- Metadados podem estar ausentes, incompletos ou alterados.
- Um IOC pode estar desatualizado ou ter sido classificado incorretamente.

## Por que uma ameaça pode não ser encontrada?

- O arquivo pode ter sido renomeado ou estar em local não percorrido.
- O acesso pode ser negado pelo Windows.
- O item pode estar em unidade removível, rede, volume não montado ou diretório excluído.
- Limites de quantidade ou profundidade podem ser atingidos.
- A técnica pode ser nova ou não estar coberta pelas regras atuais.
- Processos ou módulos podem encerrar antes da coleta.

## Como reduzir falsos positivos

1. Não decidir por nome isolado.
2. Correlacionar indicadores independentes.
3. Verificar hash, assinatura, caminho e contexto.
4. Registrar a justificativa da classificação.
5. Manter revisão humana antes de qualquer medida disciplinar.
6. Atualizar e revisar os IOCs utilizados.

## Declaração de cobertura

Uma varredura concluída não garante cobertura absoluta nem prova que o sistema esteja livre de ferramentas não permitidas. O relatório deve indicar claramente erros, exclusões e limites atingidos.
