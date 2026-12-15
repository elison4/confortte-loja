import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { ProductGrid, Loading } from '../components';

function Produtos({products,categories,loading}) { const [search,setSearch]=useState(''),[cat,setCat]=useState(''); const filtered=products.filter(p=>p.ativo&&(!cat||String(p.categoriaId)===cat)&&`${p.nome} ${p.descricao||''}`.toLowerCase().includes(search.toLowerCase())); return <main className="section page-section"><div className="page-title"><span className="eyebrow">NOSSA COLEÇÃO</span><h1>Produtos</h1><p>Peças íntimas infantis para acompanhar a rotina com conforto.</p></div><div className="catalog-tools"><label className="searchbox"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar produto..."/></label><select value={cat} onChange={e=>setCat(e.target.value)}><option value="">Todas as categorias</option>{categories.filter(c=>c.ativa).map(c=><option key={c.id} value={c.id}>{c.nome}</option>)}</select></div>{loading?<Loading/>:<><p className="result-count">{filtered.length} produto(s) encontrado(s)</p><ProductGrid products={filtered}/></>}</main> }

export default Produtos;
