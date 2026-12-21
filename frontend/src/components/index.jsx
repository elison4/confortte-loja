
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Menu,
  X,
  Sparkles,
  RefreshCw,
  Camera,
  MessageCircle,
  Code2,
} from 'lucide-react';

import { imageOf, imageUrl, money } from '../services/api';

const WHATSAPP = '5548991870522';
const INSTAGRAM = 'https://www.instagram.com/conforttemodainfantil/';

function Brand({ light = false }) {
  return (
    <Link
      to="/"
      className={`brand ${light ? 'brand-light' : ''}`}
    >
      <img
        src="/logo-confortte.jpeg"
        alt="Conforttê Peças íntimas"
      />
      <span className="sr-only">
        Conforttê Peças íntimas
      </span>
    </Link>
  );
}



function EmDevLogo() {
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '12px',
      }}
    >
      <svg
        width="66"
        height="48"
        viewBox="0 0 480 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Logo EM"
      >
        <path
          d="M98 82 H211 L307 151 L403 78 V239"
          stroke="#000000"
          strokeWidth="16"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <path
          d="M98 153 H211 L307 224 L368 178"
          stroke="#000000"
          strokeWidth="16"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <path
          d="M98 82 V239 H211"
          stroke="#000000"
          strokeWidth="16"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      </svg>

      <div style={{ lineHeight: 1.1 }}>
        <strong
          style={{
            display: 'block',
            fontSize: '22px',
            fontWeight: 800,
            letterSpacing: '1px',
            color: '#171717',
          }}
        >
          EM DEV
        </strong>

        <small
          style={{
            display: 'block',
            marginTop: '4px',
            fontSize: '10px',
            letterSpacing: '0.5px',
            color: '#777777',
          }}
        >
          Desenvolvimento Web
        </small>
      </div>
    </div>
  );
}



function Header({ cartCount }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="header-inner">
        <Brand />

        <button
          className="mobile-menu"
          onClick={() => setOpen(!open)}
          aria-label="Abrir menu"
        >
          {open ? <X /> : <Menu />}
        </button>

        <nav className={open ? 'nav-open' : ''}>
          <Link to="/" onClick={() => setOpen(false)}>
            Início
          </Link>

          <Link to="/produtos" onClick={() => setOpen(false)}>
            Produtos
          </Link>

          <Link to="/acompanhar-pedido" onClick={() => setOpen(false)}>Acompanhar pedido</Link>

          <a href="/admin">Área administrativa</a>
        </nav>

        <Link
          to="/carrinho"
          className="cart-link"
          aria-label="Carrinho"
        >
          <ShoppingBag size={20} />
          <span>Carrinho</span>
          <b>{cartCount}</b>
        </Link>
      </div>
    </header>
  );
}

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <>
      <footer
        className="footer"
        style={{
          position: 'relative',
          background: '#fff9f1',
          color: '#6e3434',
          padding: '42px 20px 24px',
          marginTop: '50px',
          borderTop: '2px solid #f0d5ce',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            maxWidth: '1100px',
            margin: '0 auto',
          }}
        >
          <Brand />

          <p style={{ margin: '15px 0 25px' }}>
            Conforto, carinho e cuidado em cada detalhe.
          </p>

          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '25px',
              marginBottom: '30px',
            }}
          >
            <a
              href={INSTAGRAM}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Camera da Conforttê"
              style={socialStyle}
            >
              <Camera size={21} />
              <span>Instagram</span>
            </a>

            <a
              href={`https://wa.me/${WHATSAPP}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp da Conforttê"
              style={socialStyle}
            >
              <MessageCircle size={21} />
              <span>WhatsApp</span>
            </a>
          </div>

          <a
            href={`https://wa.me/${WHATSAPP}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-block',
              color: '#fff',
              background: '#25D366',
              textDecoration: 'none',
              padding: '11px 22px',
              borderRadius: '25px',
              fontWeight: 600,
              marginBottom: '30px',
            }}
          >
            <MessageCircle
              size={18}
              style={{
                verticalAlign: 'middle',
                marginRight: '8px',
              }}
            />
            Fale conosco
          </a>

          <div
            style={{
              borderTop: '1px solid #ead5ce',
              paddingTop: '22px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '20px',
            }}
          >
            <small>
              © {currentYear} Conforttê Peças Íntimas.
              Todos os direitos reservados.
            </small>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              <span style={{ fontSize: '13px' }}>
                Desenvolvido por
              </span>

              <EmDevLogo />
            </div>
          </div>
        </div>
      </footer>

      <a
        href={`https://wa.me/${WHATSAPP}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Conversar pelo WhatsApp"
        style={{
          position: 'fixed',
          right: '22px',
          bottom: '22px',
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: '#25D366',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
          zIndex: 999,
          textDecoration: 'none',
        }}
      >
        <MessageCircle size={29} />
      </a>
    </>
  );
}

const socialStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '9px',
  color: '#a8323d',
  textDecoration: 'none',
  fontWeight: 600,
};

function Hero() {
  return (
    <section className="hero">
      <div className="hero-copy">
        <span className="eyebrow">
          <Sparkles size={15} />
          CONFORTO PARA CADA FASE
        </span>

        <h1>
          Carinho que se sente
          <br />
          <em>em cada detalhe.</em>
        </h1>

        <p>
          Peças íntimas infantis escolhidas com cuidado
          para acompanhar os pequenos com conforto no dia a dia.
        </p>

        <Link className="button button-red" to="/produtos">
          Conheça os produtos <span>→</span>
        </Link>
      </div>

      <div className="hero-art">
        <div className="hero-orbit orbit-one" />
        <div className="hero-orbit orbit-two" />
        <div className="hero-bow">🎀</div>
        <span>Conforto e delicadeza</span>
      </div>
    </section>
  );
}

function ProductGrid({ products }) {
  if (!products.length) {
    return <Empty text="Ainda não há produtos cadastrados." />;
  }

  return (
    <div className="product-grid">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}

function ProductCard({ product: p }) {
  const img = imageOf(p);
  const esgotado = Array.isArray(p.variantes) && p.variantes.length > 0 && p.variantes.every((v) => Number(v.estoque || 0) <= 0);

  return (
    <Link className="product-card" to={`/produto/${p.id}`}>
      <div className="product-photo">
        {img ? (
          <img src={imageUrl(img)} alt={p.nome} />
        ) : (
          <div className="product-placeholder">
            <span>🎀</span>
            <small>Conforttê</small>
          </div>
        )}

        <span className="photo-tag">Conforttê</span>
        {esgotado && <span className="stock-tag">ESGOTADO</span>}
      </div>

      <div className="product-info">
        <small>
          {p.categoria?.nome || 'Moda íntima infantil'}
        </small>

        <h3>{p.nome}</h3>
        <b>{money(p.preco)}</b>
      </div>
    </Link>
  );
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  required = false,
  placeholder = '',
  maxLength,
}) {
  return (
    <label className="field">
      <span>
        {label}
        {required ? ' *' : ''}
      </span>

      <input
        type={type}
        value={value}
        required={required}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

function Loading() {
  return (
    <div className="loading">
      <RefreshCw className="spin" />
      Carregando...
    </div>
  );
}

function Empty({ text, children }) {
  return (
    <div className="empty-state">
      <span>🎀</span>
      <p>{text}</p>
      {children}
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="stat-card">
      <small>{label}</small>
      <strong>{value}</strong>
    </div>
  );
}

function AdminHeading({ title, subtitle }) {
  return (
    <div className="admin-heading">
      <div>
        <span className="eyebrow">
          CONFORTTÊ · ADMINISTRAÇÃO
        </span>

        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
    </div>
  );
}

export {
  Brand,
  Header,
  Footer,
  Hero,
  ProductGrid,
  ProductCard,
  Field,
  Loading,
  Empty,
  Stat,
  AdminHeading,
};
