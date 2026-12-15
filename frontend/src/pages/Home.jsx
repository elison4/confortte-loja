import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Baby, ShoppingBag } from 'lucide-react';
import { Hero, ProductGrid } from '../components';
import { Loading } from '../components';

function Home({products,categories,loading}) { const featured=products.filter(p=>p.ativo && p.destaque); return <main><Hero/><section className="trust-strip"><div><Heart/><b>Conforto em primeiro lugar</b><small>Peças pensadas para o dia a dia</small></div><div><Baby/><b>Moda íntima infantil</b><small>Seleção com carinho e cuidado</small></div><div><ShoppingBag/><b>Compra fácil</b><small>Uma experiência simples e segura</small></div></section><section className="section"><div className="section-heading"><div><span className="eyebrow">ESCOLHIDOS COM CARINHO</span><h2>Destaques da Conforttê</h2><p>Conheça alguns produtos da nossa coleção.</p></div><Link className="text-link" to="/produtos">Ver todos os produtos →</Link></div>{loading?<Loading/>:<ProductGrid products={featured.length?featured:products.filter(p=>p.ativo).slice(0,4)}/>}</section><section className="category-band"><span className="eyebrow">NOSSA LOJA</span><h2>Pequenos detalhes, muito conforto.</h2><p>Encontre opções para compor o dia a dia com praticidade e delicadeza.</p><Link to="/produtos" className="button button-outline">Explorar coleção</Link></section></main> }

export default Home;
