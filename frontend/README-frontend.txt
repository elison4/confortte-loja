CONFORTTE - FRONTEND ORGANIZADO EM PÁGINAS

O frontend foi refatorado mantendo a API atual. As telas agora ficam em arquivos separados dentro de src/pages e src/pages/admin. Os componentes reutilizáveis estão em src/components e as chamadas HTTP em src/services/api.js.

Instalação: npm install
Configuração: copie .env.example para .env e ajuste VITE_API_URL se necessário.
Execução: npm run dev
Build de verificação: npm run build

Rotas: /, /produtos, /produto/:id, /carrinho, /pedido, /pagamento/retorno, /admin, /admin/dashboard, /admin/estoque, /admin/pedidos.

A autenticação administrativa continua sendo apenas a barreira local demonstrativa já existente. Não publicar antes de proteger as rotas no backend. O fluxo de pagamento real ainda não está integrado.
