# ScaleContab Gestão

Sistema de execução e gestão comercial para escritórios contábeis — MVP baseado no PRD v1.0.

**Stack:** Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + Drizzle ORM + SQLite (better-sqlite3) + NextAuth v5.

> Por que SQLite e não Postgres? Pra rodar local com **zero configuração** (sem precisar instalar/configurar um banco separado). Quando for pra produção, é uma troca simples no `src/db/index.ts` (veja seção "Indo para produção" no fim deste arquivo).

---

## 1. Rodando localmente

### Pré-requisitos
- Node.js 20 ou superior ([nodejs.org](https://nodejs.org))
- npm (já vem com o Node)

### Passo a passo

```bash
# 1. Instale as dependências
npm install

# 2. Copie o arquivo de variáveis de ambiente
cp .env.example .env.local

# 3. (Opcional, mas recomendado) Gere uma chave secreta e cole no .env.local
openssl rand -base64 32
# Cole o resultado em AUTH_SECRET dentro do .env.local

# 4. Rode as migrations (cria o banco SQLite em ./data/scalecontab.db)
npm run db:migrate

# 5. Popule com dados de exemplo + conta de demonstração pronta pra testar
npm run db:seed -- --demo

# 6. Suba o servidor de desenvolvimento
npm run dev
```

Acesse **http://localhost:3000**.

**Login de demonstração** (criado pelo seed com `--demo`):
- E-mail: `demo@scalecontab.com.br`
- Senha: `demo1234`

Ou clique em "Criar conta" na tela de login pra testar o onboarding do zero.

---

## 2. Subindo para o GitHub

```bash
# Dentro da pasta do projeto
git init
git add .
git commit -m "ScaleContab Gestão - MVP inicial"

# Crie um repositório vazio no GitHub (github.com/new), depois:
git remote add origin https://github.com/SEU-USUARIO/SEU-REPOSITORIO.git
git branch -M main
git push -u origin main
```

O `.gitignore` já está configurado para **não subir**: `node_modules`, `.next`, o banco SQLite local (`data/*.db`) e o `.env.local` (que contém segredos). Apenas `.env.example` vai junto, como referência.

---

## 3. Estrutura do projeto

```
src/
├── app/
│   ├── (auth)/            # login, criar conta, esqueci senha (sem sidebar)
│   ├── (app)/onboarding/  # fluxo de onboarding em 4 telas
│   └── (dashboard)/       # app principal, com sidebar:
│       ├── dashboard/     # tela inicial (rotina do dia, métricas, funil, metas)
│       ├── pipeline/      # Kanban de oportunidades
│       ├── lead/[id]/     # página de detalhe do lead
│       ├── contatos/      # tabela + importação CSV
│       ├── rotina/        # modo de execução (uma oportunidade por vez)
│       ├── scripts/       # biblioteca de scripts de venda
│       ├── metas/         # configuração de metas mensais
│       └── configuracoes/ # meu escritório, usuários, assinatura
├── components/            # componentes de UI reutilizáveis
├── db/
│   ├── schema.ts           # todas as tabelas (Drizzle ORM)
│   ├── index.ts             # conexão com o banco
│   └── seed/index.ts        # popula scripts padrão + dados de demonstração
├── lib/
│   ├── actions/             # server actions (criar lead, mover etapa, etc.)
│   ├── queries/              # consultas de métricas/dashboard
│   ├── auth.ts / auth.config.ts  # NextAuth
│   └── pipeline.ts           # constantes do funil (etapas, motivos de perda...)
└── middleware.ts            # protege rotas autenticadas
```

---

## 4. Comandos úteis

| Comando | O que faz |
|---|---|
| `npm run dev` | Sobe o servidor de desenvolvimento |
| `npm run build` | Gera o build de produção |
| `npm run start` | Roda o build de produção localmente |
| `npm run db:generate` | Gera uma nova migration a partir de mudanças no `schema.ts` |
| `npm run db:migrate` | Aplica as migrations pendentes no banco |
| `npm run db:seed` | Popula a biblioteca de scripts padrão em todas as organizações |
| `npm run db:seed -- --demo` | Além disso, cria a organização de demonstração |

---

## 5. O que já está implementado (P0 do PRD, seção 38)

- [x] Autenticação (criar conta, login, logout)
- [x] Onboarding em 4 telas
- [x] Dashboard (rotina do dia, métricas, funil de conversão, progresso de metas)
- [x] Cadastro de leads
- [x] Importação via CSV
- [x] Pipeline Kanban (arrastar e soltar entre etapas)
- [x] Página do lead (WhatsApp, follow-up, ganho/perdido, histórico, observações)
- [x] Minha Rotina (modo execução, uma oportunidade por vez)
- [x] Scripts (biblioteca padrão + criação de novos)
- [x] Metas mensais
- [x] Cálculo automático de novo MRR
- [x] Isolamento de dados entre organizações (toda query filtra por `organizationId`)

### O que ainda falta (fora do escopo desta primeira entrega)
- Múltiplos usuários por escritório com convite por e-mail (hoje só o admin criado no signup existe; a tela "Usuários" já lista, mas não tem convite)
- Edição de dados do escritório (tela existe, mas o formulário está desabilitado)
- Recuperação de senha real (a tela existe, mas não envia e-mail)
- Cobrança/assinatura (Stripe ou similar)
- Tudo que o PRD marca como V1.1 e V2 (seções 39-40): dashboard por vendedor, playbooks, score comercial, WhatsApp oficial, etc.

---

## 6. Indo para produção

Para produção, é recomendado trocar SQLite por Postgres (mais robusto para múltiplos acessos simultâneos):

1. Troque `better-sqlite3` + `drizzle-orm/better-sqlite3` por `pg` + `drizzle-orm/node-postgres` em `src/db/index.ts` e `drizzle.config.ts`.
2. Configure `DATABASE_URL` (ex: banco gerenciado no Railway, Supabase, Neon ou RDS).
3. Rode `npm run db:generate` novamente (o schema em `schema.ts` muda muito pouco entre os dois dialetos) e aplique as migrations no banco de produção.
4. Publique em qualquer serviço que rode Next.js (Vercel, Railway, Render). Configure as mesmas variáveis do `.env.example` no painel do serviço, com `AUTH_SECRET` novo e `NEXTAUTH_URL` apontando pro domínio real.
