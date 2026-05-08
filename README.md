# 🍔 Click Come

**Sistema de gestão completo para hamburgueria / restaurante fast-food.**
Construído por **Thiago Beraldo**.

Plataforma moderna, escalável e responsiva, com foco em pedidos online, operação de cozinha (KDS), entregas, administração do negócio e experiência do cliente.

---

## 📦 Stack

### Frontend
- React 18 + Vite + TypeScript
- Material UI (MUI v5)
- React Query (TanStack Query)
- Zustand (estado global)
- React Router v6
- React Hook Form + Zod
- Axios
- Socket.IO client

### Backend
- Node.js + NestJS + TypeScript
- Prisma ORM + PostgreSQL
- JWT (access + refresh) + RBAC
- Socket.IO (WebSocket)
- Redis (cache + filas)
- Pino (logs estruturados)
- Multer + Sharp (uploads + compressão)
- Helmet, CORS, rate-limit, class-validator

### Infra
- Docker + Docker Compose
- PostgreSQL 16 + Redis 7
- Pronto para deploy (12-factor)

---

## 🗂️ Estrutura do monorepo

```
click-come/
├── backend/          # API NestJS
├── frontend/         # SPA React + Vite
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 🚀 Como rodar

```bash
# 1. Subir banco e redis
docker compose up -d postgres redis

# 2. Backend
cd backend
cp .env.example .env
npm install
npx prisma migrate dev
npm run seed
npm run start:dev   # http://localhost:3333

# 3. Frontend
cd ../frontend
npm install
npm run dev         # http://localhost:5173
```

Ou subir tudo:
```bash
docker compose up --build
```

---

## 👥 Perfis de usuário (RBAC)

| Role        | Acesso                                       |
|-------------|----------------------------------------------|
| ADMIN       | Tudo                                         |
| MANAGER     | Produtos, pedidos, relatórios                |
| KITCHEN     | KDS                                          |
| DELIVERY    | Painel de entregas                           |
| ATTENDANT   | PDV / pedidos                                |
| CUSTOMER    | Cardápio, carrinho, seus pedidos             |

---

## 🧱 Módulos do backend

`auth`, `users`, `roles`, `products`, `categories`, `additionals`, `orders`,
`coupons`, `addresses`, `payments`, `delivery`, `stock`, `favorites`,
`uploads`, `audit`, `logs`, `settings`, `realtime`.

---

## 🔐 Segurança

- Hash bcrypt (cost 12)
- Refresh token rotativo armazenado em DB (revogável)
- Rate limit global + por rota sensível
- Helmet + CORS allowlist
- Validação global (class-validator + Zod no front)
- Sanitização de input
- Soft delete e auditoria (quem, quando, IP, antes/depois)

---

## 📈 Observabilidade

- Logs JSON estruturados (Pino) com `requestId`
- AuditLog persistido em DB
- Healthcheck `/health`
- Métricas prontas para Prometheus (extensível)

---

© Click Come — Thiago Beraldo
```
