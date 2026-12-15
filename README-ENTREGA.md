# Conforttê Peças Íntimas

Loja virtual desenvolvida com React, Vite, NestJS, Prisma e PostgreSQL.

## Estrutura
- frontend/: loja virtual em React.
- backend/: API NestJS.
- backend/prisma/: schema e migrações do banco.
- backend/uploads/: imagens dos produtos.

## Requisitos
- Node.js LTS
- PostgreSQL

## Backend
Entre na pasta backend, instale as dependências e configure o arquivo .env local.

```bash
cd backend
npm install
npx prisma generate
npm run start:dev
```

## Frontend
Configure frontend/.env usando frontend/.env.example como referência.

```bash
cd frontend
npm install
npm run dev
```

## Funcionalidades
- Catálogo, categorias e variantes de produtos.
- Carrinho e criação de pedidos.
- Consulta de status dos pedidos.
- Painel administrativo protegido por autenticação JWT.
- Código de integração com Mercado Pago e webhook.

## Observações
- A integração de pagamento ainda precisa de validação completa em produção.
- Não publique arquivos .env, tokens ou credenciais.
- Não utilize credenciais de produção em testes locais.
- A hospedagem precisa oferecer armazenamento persistente para as imagens.
- Revise as transições de status antes de disponibilizar a loja.

## Build
Backend: npm run build
Frontend: npm run build
