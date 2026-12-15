import React, { useEffect, useState } from 'react';
import { request, money } from '../../services/api';
import { Stat, AdminHeading, Loading } from '../../components';

function Dashboard({products}){const [orders,setOrders]=useState([]),[error,setError]=useState('');useEffect(()=>{request('/pedidos').then(setOrders).catch(e=>setError(e.message))},[]);const paid=orders.filter(o=>['PAGO'].includes(o.status));const revenue=paid.reduce((n,o)=>n+Number(o.total||0),0);const low=products.flatMap(p=>(p.variantes||[]).map(v=>({...v,product:p.nome}))).filter(v=>v.estoque<=5);return <><AdminHeading title="Dashboard" subtitle="Visão geral da Conforttê"/><div className="stats-grid"><Stat label="Pedidos" value={orders.length}/><Stat label="Produtos ativos" value={products.filter(p=>p.ativo).length}/><Stat label="Aguardando pagamento" value={orders.filter(o=>o.status==='AGUARDANDO_PAGAMENTO').length}/><Stat label="Vendas pagas" value={money(revenue)}/></div><div className="admin-panel"><h2>Estoque baixo</h2>{low.length?low.slice(0,8).map(v=><div className="low-stock" key={v.id}><span>{v.product} · {v.cor?.nome} / {v.tamanho?.nome}</span><b>{v.estoque} un.</b></div>):<p>Nenhuma variante com estoque baixo.</p>}</div>{error&&<div className="form-error">Não foi possível carregar pedidos: {error}</div>}</>}


export default Dashboard;
