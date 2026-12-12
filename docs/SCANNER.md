# CloudShield Scanner

## Finalidade

O CloudShield Scanner é o componente desktop destinado a coletar e analisar indicadores locais que possam ajudar a identificar ferramentas associadas a cheats, mod menus, loaders e injeção em ambientes FiveM/GTA V.

O cliente conhecido do projeto utiliza C# com .NET 8 para Windows.

## Áreas de análise documentadas

### Arquivos e diretórios

O Scanner pode percorrer locais relevantes do computador, incluindo diretórios de usuário, pastas de jogos/mods, diretórios de dados de aplicações e raízes de unidades locais. A varredura está sujeita a limites de profundidade e quantidade, exclusões de diretórios e permissões do Windows.

### Indicadores por nome e família

A análise pode procurar nomes associados a famílias de ferramentas, como:

- Loaders e manual map loaders.
- Injetores de DLL ou de processos.
- Mappers de drivers/kernel.
- Executores de scripts e Lua.
- Mod menus e ferramentas de cheat.
- Spoofers.

Um nome coincidente é apenas um indicador textual. Não comprova que o arquivo seja malicioso ou que tenha sido utilizado.

### Hashes conhecidos

O Scanner pode comparar hashes SHA-256 com indicadores de comprometimento (IOC) previamente conhecidos. Uma correspondência exata deve ser registrada com o hash e o contexto do arquivo.

Uma correspondência de hash identifica o mesmo conteúdo conhecido; não substitui análise de contexto, origem, execução ou confirmação humana.

### Processos e módulos

A análise pode considerar processos ativos e módulos carregados relacionados ao FiveM/GTA V, conforme as permissões disponíveis. A ausência de acesso a um processo ou módulo deve ser registrada como limitação, e não interpretada como ausência de ameaça.

## Recomendações de execução

- Feche aplicações desnecessárias antes de iniciar uma inspeção, quando possível.
- A execução como administrador pode ampliar o acesso a algumas informações protegidas, mas não garante cobertura total.
- Leia o relatório completo, incluindo erros, diretórios ignorados e limites atingidos.
- Não interprete uma varredura sem erros como prova de que o computador está limpo.

## Limites

Nenhum scanner local consegue garantir a identificação de todo cheat, loader ou ferramenta maliciosa. Técnicas novas, arquivos protegidos, criptografia, alterações de nome, exclusões e limites operacionais podem impedir uma detecção.
