import React from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ClipboardList,
  KeyRound,
  LogOut,
} from 'lucide-react';
import { Brand } from './index';
import { TOKEN_KEY } from '../services/api';

function AdminLayout({ children }) {
  const navigate = useNavigate();
  const token = sessionStorage.getItem(TOKEN_KEY);

  if (!token) return <Navigate to="/admin" replace />;

  const logout = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem('confortte-admin-session');
    navigate('/admin', { replace: true });
  };

  return (
    <main className="admin-area">
      <aside className="admin-sidebar">
        <Brand />
        <span className="eyebrow">PAINEL DA LOJA</span>
        <Link to="/admin/dashboard"><LayoutDashboard /> Dashboard</Link>
        <Link to="/admin/estoque"><Package /> Estoque e produtos</Link>
        <Link to="/admin/pedidos"><ClipboardList /> Pedidos</Link>
        <Link to="/admin/seguranca"><KeyRound /> Alterar minha senha</Link>
        <button onClick={logout}><LogOut /> Sair</button>
      </aside>
      <div className="admin-content">{children}</div>
    </main>
  );
}

export default AdminLayout;
