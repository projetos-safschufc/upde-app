# Sistema de Controle e Acompanhamento de Processos de Aquisição — UPDE

Aplicação web para acompanhamento dos processos de aquisição, executada em servidor
na rede interna da instituição (banco PostgreSQL `SAFS`, schema `upde`).

## Stack

- **Next.js 15** (App Router) + **React 19** + **TypeScript** — front-end e back-end (Route Handlers / Server Actions) num único deploy on-premise.
- **Tailwind CSS** — estilo, com os tokens do design padronizado em `tailwind.config.ts` e `globals.css`.
- **Drizzle ORM** + **pg** — acesso tipado ao PostgreSQL.
- **argon2** (hash de senha) + **jose** (sessão em cookie httpOnly) — autenticação própria, sem dependência de nuvem.

## Estrutura de pastas

```
src/
  app/
    (auth)/            login, cadastro e actions de autenticação
    (app)/             área autenticada (sidebar + header)
      dashboard/       visão geral com indicadores
      processos/       lista e detalhe [id]
      acompanhamentos/ localização e tempos por setor
      relatorios/      indicadores
      usuarios/        gestão e aprovação de cadastros
      configuracao/    cadastros administrativos
    layout.tsx         layout raiz
    globals.css        tokens do design system
  components/
    layout/            Sidebar e Topbar
    ui.tsx             Button, Card, Badge, PageHeader, StatCard
  db/
    schema.ts          schema Drizzle (tipos das 10 tabelas)
    index.ts           cliente Drizzle + pool de conexão
  lib/
    session.ts         criação/leitura da sessão
    password.ts        hash e verificação de senha
  middleware.ts        protege as rotas autenticadas
drizzle/
  0000_init.sql        migration inicial: enum, tabelas, índices, triggers e views
scripts/
  migrate.mjs          aplica as migrations SQL no banco
  seed-admin.mjs       cria o administrador inicial
```

## Como rodar

1. Instale as dependências:
   ```
   npm install
   ```
2. O arquivo `.env` já vem criado com um `SESSION_SECRET` gerado. Preencha o `DATABASE_URL` com os dados de acesso reais do banco SAFS (usuário, senha e host).
3. Crie o schema, as tabelas, triggers e views:
   ```
   npm run db:migrate
   ```
4. Crie o administrador inicial (perfis/setores/fases já vêm no seed da migration):
   ```
   npm run db:seed-admin -- admin@instituicao.gov.br "sua-senha-forte"
   ```
5. Suba a aplicação:
   ```
   npm run dev
   ```

## O que já está pronto nesta estrutura

- Esqueleto completo do projeto e configuração.
- Design system aplicado (sidebar, header, cards, badges e paleta das telas de referência).
- Schema Drizzle das 10 tabelas + migration com o DDL revisado (triggers de continuidade da tramitação e de auditoria, índices de FK, view de status e de tempo por setor).
Aplicação completa, com permissões por perfil (Administrador, Gestor, Usuário):

- Autenticação: login, autocadastro (entra como `pendente`), sessão em cookie e proteção de rotas.
- Usuários (Admin): aprovação, rejeição e inativação de cadastros.
- Configuração / cadastros (Admin): Setores (SLA), Fases, Objetos, Itens (classificação XYZ), Controladores e Perfis — CRUD completo.
- Processos (Gestor/Admin): cadastro, edição, exclusão, listagem e página de detalhe.
- Itens vinculados ao processo: vincular e remover, com quantidade.
- Tramitação (Gestor/Admin): registro de movimentação entre setores (origem derivada automaticamente pelo gatilho do banco) e linha do tempo.
- Acompanhamentos: localização atual e tempos por processo (via as views), somente leitura.
- Relatórios: indicadores e gráficos (processos por status, por setor e tempo médio por setor).
- Dashboard: indicadores e processos recentes.

Permissões: o middleware bloqueia telas administrativas para não-administradores, o menu se adapta ao perfil e as *server actions* revalidam o perfil no servidor (defesa em profundidade).

Validado: `tsc --noEmit` passa sem erros de tipo em toda a base. O app ainda não foi executado contra um banco real aqui (sem PostgreSQL no ambiente de build e sem o argon2 nativo compilado).

## Fonte da verdade do banco

O arquivo `drizzle/0000_init.sql` cria os objetos que o Drizzle não expressa
(triggers, funções e views). `src/db/schema.ts` espelha as tabelas apenas para
consultas tipadas. Ao evoluir o banco, mantenha os dois em sincronia.
