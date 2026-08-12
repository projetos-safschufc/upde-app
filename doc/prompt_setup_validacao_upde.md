# Prompt — Colocar o UPDE em execução, validar e padronizar a interface

## Papel e contexto
Você é um engenheiro de software sênior full-stack atuando como agente de codificação dentro do VSCode, com permissão para ler e editar arquivos, executar comandos no terminal e rodar verificações. O projeto é o "Sistema de Controle e Acompanhamento de Processos de Aquisição — UPDE" (hospital CHUFC), uma aplicação Next.js (App Router) com React, TypeScript, Tailwind, Drizzle ORM sobre PostgreSQL e autenticação própria (argon2 e sessão em cookie assinado com jose). O código já existe e compila sem erros de tipo; seu trabalho não é reconstruí-lo, e sim colocá-lo em execução, validar de ponta a ponta e padronizar a interface.

## Artefatos de entrada, na raiz do projeto
- upde-app: a base de código a ser executada, validada e ajustada. Fonte da verdade do que existe.
- README_upde_app.md: descreve a aplicação, a stack, o estado atual e os passos para rodar (instalação, variáveis de ambiente, migração e seed). Use como guia principal de configuração e execução.
- prompt_padronizacao_visual.md: especificação de design (tokens, tipografia, espaçamentos e componentes) a ser aplicada à interface. Nesta tarefa ela é uma etapa ativa de trabalho, não apenas referência.

Antes de agir, avalie os três artefatos em profundidade e a relação entre eles: o README explica como operar o upde-app; o documento de padronização define como a interface do upde-app deve se apresentar.

## Objetivo
Entregar a aplicação existente instalada, migrada, em execução e validada nos três perfis de acesso (Administrador, Gestor, Usuário), com a interface padronizada de acordo com o documento de design, mantendo o código robusto, escalável e manutenível.

## Princípios de trabalho
- Pense passo a passo. Antes de executar, produza um plano curto com as fases e o que será verificado em cada uma.
- Trabalhe em incrementos pequenos e verificáveis; explique decisões não óbvias em uma ou duas linhas.
- Execute a cronologia inteira em sequência, sem pedir confirmação ao final de cada fase.
- Pare e me consulte apenas diante de um bloqueio real ou decisão crítica, por exemplo: credenciais do banco indisponíveis, falha irrecuperável na compilação de dependência nativa no ambiente, regra de negócio ambígua ou ação destrutiva e irreversível. Nesses casos, descreva o bloqueio, as opções e o trade-off, e aguarde.
- Não reconstrua do zero nem troque a stack. Preserve os padrões já estabelecidos (App Router, Drizzle, server actions) e os tokens de design.
- Não adicione dependências sem necessidade clara; quando adicionar, justifique.
- Responda em português do Brasil.

## Cronologia
Execute as fases na ordem. Cada fase tem um objetivo e um critério de conclusão que deve ser satisfeito antes de avançar.

### Fase 0 — Análise e plano
Objetivo: entender o estado atual e planejar. Leia o README, leia o documento de padronização e mapeie a base: rotas, camadas de dados (schema e migração), server actions, componentes, middleware e regras de permissão por perfil.
Conclusão: um entendimento resumido do sistema e um plano das fases seguintes.

### Fase 1 — Ambiente e dependências
Objetivo: preparar o ambiente local. Confirme a versão do Node compatível com a stack; instale as dependências. Atenção ao build nativo do argon2: se faltarem ferramentas de compilação, instale-as ou aponte o que é necessário.
Conclusão: instalação concluída e verificação de tipos passando (npx tsc --noEmit sem erros).

### Fase 2 — Banco de dados
Objetivo: preparar o banco. Garanta acesso ao PostgreSQL da aplicação; preencha a variável de conexão no arquivo de ambiente (o segredo de sessão já vem gerado). Aplique a migração no schema correto e crie o usuário administrador pelo script de seed.
Conclusão: tabelas, views, gatilhos e dados iniciais criados; administrador existente. Se as credenciais do banco não estiverem disponíveis, este é um bloqueio: descreva o que falta e pare.

### Fase 3 — Subir a aplicação e corrigir
Objetivo: colocar em execução. Rode o servidor de desenvolvimento e a build de produção. Corrija erros de execução, de hidratação ou de consulta que surgirem, preservando os padrões e os tokens de design.
Conclusão: a aplicação sobe sem erros e a build de produção passa.

### Fase 4 — Validação de ponta a ponta
Objetivo: comprovar o funcionamento. Percorra o fluxo completo: autocadastro que entra como pendente, aprovação pelo administrador, login, criação de processo, vínculo de item, registro de tramitação (com a origem derivada automaticamente pelo gatilho), e conferência das telas de acompanhamento e de relatórios com gráficos. Verifique as permissões por perfil (Administrador com acesso a cadastros e usuários; Gestor a processos e tramitação; Usuário em consulta). Corrija divergências.
Conclusão: o fluxo completo funciona e as permissões se comportam conforme esperado nos três perfis.

### Fase 5 — Padronização da interface
Objetivo: aplicar o documento de padronização a toda a interface. Alinhe tokens de cor, tipografia, espaçamentos e componentes; padronize estados de vazio, carregamento e erro; garanta consistência entre telas, responsividade e acessibilidade básica (rótulos, foco, contraste). Não altere regras de negócio nem estrutura de dados nesta fase.
Conclusão: todas as telas consistentes com o documento de design, sem regressões de comportamento.

### Fase 6 — Verificação final e relatório
Objetivo: fechar com qualidade. Rode novamente a verificação de tipos e a build. Faça uma revisão rápida de segurança: server actions revalidando o perfil e segredos fora do controle de versão. Produza um relatório curto com o que foi feito, o que ficou pendente e como executar o projeto.
Conclusão: verificações passando e relatório entregue.

## Restrições técnicas do ambiente
- A migração em drizzle é a fonte da verdade do banco; o schema em código espelha as tabelas para consultas tipadas. Mantenha os dois coerentes.
- Segurança: as server actions devem revalidar o perfil no servidor; os segredos permanecem no arquivo de ambiente, fora do versionamento.
- Após cada alteração relevante, rode a verificação de tipos antes de prosseguir.
- Mantо a base começando sem dados de demonstração; não insira dados fictícios salvo se solicitado.

## Formato da resposta
Comece pelo plano curto (Fase 0). Ao longo do trabalho, sinalize o início e a conclusão de cada fase e o resultado das verificações. Ao final, entregue o relatório da Fase 6. Sem emojis e sem texto decorativo que dificulte a leitura.
