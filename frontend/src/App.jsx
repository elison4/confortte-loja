import AcompanharPedido from "./pages/AcompanharPedido";
import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useCatalog, API, request } from './services/api';

import { Header, Footer } from './components';

import Home from './pages/Home';
import Produtos from './pages/Produtos';
import ProdutoDetalhe from './pages/ProdutoDetalhe';
import Carrinho from './pages/Carrinho';
import Pedido from './pages/Pedido';
import Confirmacao from './pages/Confirmacao';

import AdminLogin from './pages/admin/Login';
import Dashboard from './pages/admin/Dashboard';
import Estoque from './pages/admin/Estoque';
import Pedidos from './pages/admin/Pedidos';
import AlterarSenha from './pages/admin/AlterarSenha';
import AdminLayout from './components/AdminLayout';

export default function App() {
  const catalog = useCatalog();

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('confortte-cart') || '[]'
      );
    } catch {
      return [];
    }
  });

  const [notice, setNotice] = useState('');

  useEffect(() => {
    localStorage.setItem('confortte-cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    let ativo = true, consultando = false, finalizado = false;
    const verificar = async () => {
      if (!ativo || consultando || finalizado) return;
      let pedido;
      try { pedido = JSON.parse(localStorage.getItem('confortte-last-order') || 'null'); } catch { return; }
      if (!pedido?.numero) return;
      consultando = true;
      try {
        const resultado = await request(`/pedidos/status/${encodeURIComponent(pedido.numero)}`);
        if (!ativo || resultado.pagamento !== 'APROVADO') return;
        finalizado = true;
        const snapshot = localStorage.getItem('confortte-checkout-cart-snapshot');
        if (snapshot && (localStorage.getItem('confortte-cart') || '[]') === snapshot) { localStorage.removeItem('confortte-cart'); setCart([]); }
        localStorage.removeItem('confortte-pending-checkout');
        localStorage.removeItem('confortte-checkout-cart-snapshot');
        localStorage.removeItem("confortte-checkout-form");
      } catch {} finally { consultando = false; }
    };
    verificar();
    const intervalo = window.setInterval(verificar, 10000);
    return () => { ativo = false; window.clearInterval(intervalo); };
  }, []);

  const notify = (message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 4500);
  };

  // Adiciona produtos vendidos por unidade.
  const add = (product, variant, quantity = 1) => {
    setCart((old) => {
      const found = old.find(
        (item) => item.type !== 'KIT' && item.variantId === variant.id
      );

      if (found) {
        return old.map((item) =>
          item.type !== 'KIT' && item.variantId === variant.id
            ? { ...item, qty: item.qty + quantity }
            : item
        );
      }

      return [
        ...old,
        {
          type: 'UNIDADE',
          variantId: variant.id,
          product,
          variant,
          qty: quantity,
          price: Number(product.preco),
        },
      ];
    });

    notify('Produto adicionado ao carrinho.');
  };

  // Adiciona um kit com várias combinações de variantes.
  const addKit = (product, selections, totalQuantity) => {
    const minimumKitQuantity = Math.max(
      1,
      Number(product.quantidadeMinima || 10)
    );

    const calculatedTotal = selections.reduce(
      (total, selection) => total + Number(selection.quantity || 0),
      0
    );

    if (calculatedTotal < minimumKitQuantity) {
      notify(
        `Este kit exige no mínimo ${minimumKitQuantity} peças.`
      );
      return;
    }

    if (Number(totalQuantity) !== calculatedTotal) {
      notify('Confira as quantidades selecionadas.');
      return;
    }

    if (
      product.permiteMistura === false &&
      selections.filter((selection) => selection.quantity > 0).length > 1
    ) {
      notify('Este produto não permite misturar variantes.');
      return;
    }

    const invalidStock = selections.some((selection) => {
      const quantity = Number(selection.quantity || 0);
      const stock = Number(selection.variant?.estoque || 0);

      return quantity <= 0 || quantity > stock;
    });

    if (invalidStock) {
      notify('Uma das opções selecionadas não possui estoque suficiente.');
      return;
    }

    const kitPrice = Number(
      product.precoKit ?? product.preco ?? 0
    );

    const unitPrice = Number(product.preco || 0);

    if (kitPrice <= 0 || unitPrice <= 0) {
      notify('O preço deste produto está inválido.');
      return;
    }

    const kitItem = {
      type: 'KIT',
      cartId: `kit-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}`,
      product,
      selections: selections.map((selection) => ({
        variantId: selection.variantId,
        variant: selection.variant,
        quantity: Number(selection.quantity),
      })),
      totalQty: calculatedTotal,
      minimumKitQuantity,
      kitPrice,
      unitPrice,
    };

    setCart((old) => [...old, kitItem]);

    notify('Kit adicionado ao carrinho.');
  };

  // Altera a quantidade de produtos vendidos por unidade.
  const changeQty = (id, delta) => {
    setCart((old) =>
      old.map((item) => {
        if (item.type === 'KIT' || item.variantId !== id) {
          return item;
        }

        const stock = Number(item.variant?.estoque || 0);

        return {
          ...item,
          qty: Math.max(
            1,
            Math.min(stock, 99, item.qty + delta)
          ),
        };
      })
    );
  };

  // Remove um produto ou um kit inteiro.
  const remove = (id) => {
    setCart((old) =>
      old.filter((item) =>
        item.type === 'KIT'
          ? item.cartId !== id
          : item.variantId !== id
      )
    );
  };

  const cartCount = cart.reduce((total, item) => {
    if (item.type === 'KIT') {
      return total + Number(item.totalQty || 0);
    }

    return total + Number(item.qty || 0);
  }, 0);

  const shared = {
    ...catalog,
    cart,
    add,
    addKit,
    changeQty,
    remove,
    notify,
    cartCount,
  };

  return (
    <>
      <Header cartCount={cartCount} />

      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}

      {catalog.error && (
        <div className="api-alert">
          {catalog.error} Confira se o backend está ativo em {API}.
        </div>
      )}

      <Routes>
        <Route path="/" element={<Home {...shared} />} />

        <Route path="/produtos" element={<Produtos {...shared} />} />

        <Route
          path="/produto/:id"
          element={<ProdutoDetalhe {...shared} />}
        />

        <Route path="/carrinho" element={<Carrinho {...shared} />} />

        <Route path="/pedido" element={<Pedido {...shared} />} />
        <Route path="/acompanhar-pedido" element={<AcompanharPedido />} />

        <Route
          path="/pagamento/retorno"
          element={<Confirmacao />}
        />

        <Route path="/admin" element={<AdminLogin />} />

        <Route
          path="/admin/dashboard"
          element={
            <AdminLayout>
              <Dashboard {...shared} />
            </AdminLayout>
          }
        />

        <Route
          path="/admin/estoque"
          element={
            <AdminLayout>
              <Estoque {...shared} />
            </AdminLayout>
          }
        />

        <Route
          path="/admin/pedidos"
          element={
            <AdminLayout>
              <Pedidos />
            </AdminLayout>
          }
        />

        <Route path="/admin/seguranca" element={<AdminLayout><AlterarSenha /></AdminLayout>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Footer />
    </>
  );
}
