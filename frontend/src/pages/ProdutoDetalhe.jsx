
import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  Minus,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

import { imageOf, imageUrl, money } from '../services/api';
import { Empty } from '../components';

function ProdutoDetalhe({ products, add, addKit, notify }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const product = products.find(p => String(p.id) === id);

  const [quantities, setQuantities] = useState({});
  const [selectedColorId, setSelectedColorId] = useState(null);
  const [selectedSizeId, setSelectedSizeId] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [unitQuantity, setUnitQuantity] = useState(1);

  const isKit = product?.tipoVenda === 'KIT';

  const minimumKitQuantity = Math.max(
    1,
    Number(product?.quantidadeMinima || 10)
  );

  const unitPrice = Number(product?.preco || 0);
  const kitPrice = Number(product?.precoKit ?? product?.preco ?? 0);

  const variants = useMemo(
    () => (product?.variantes || []).filter(v => v.ativo),
    [product]
  );

  const colors = useMemo(() => {
    const map = new Map();

    variants.forEach(variant => {
      if (variant.cor && !map.has(variant.cor.id)) {
        map.set(variant.cor.id, variant.cor);
      }
    });

    return Array.from(map.values());
  }, [variants]);

  useEffect(() => {
    setQuantities({});
    setSelectedSizeId(null);
    setUnitQuantity(1);

    const firstColor = product?.variantes?.find(v => v.ativo)?.corId ?? null;
    setSelectedColorId(firstColor);
    setSelectedImage(null);
  }, [id]);

  const colorImages = useMemo(() => {
    if (!product) return [];

    const images = product.imagens || [];

    const selected = images.filter(
      image => Number(image.corId) === Number(selectedColorId)
    );

    const general = images.filter(image => image.corId == null);

    return selected.length ? selected : general;
  }, [product, selectedColorId]);

  useEffect(() => {
    setSelectedImage(colorImages[0] || null);
  }, [selectedColorId, product]);

  const activeImage =
    selectedImage || colorImages[0] || imageOf(product);

  const activeImageIndex = colorImages.findIndex(
    image => image.id === activeImage?.id
  );

  function changeImage(direction) {
    if (colorImages.length <= 1) return;

    const currentIndex = activeImageIndex >= 0 ? activeImageIndex : 0;

    const nextIndex =
      (currentIndex + direction + colorImages.length) %
      colorImages.length;

    setSelectedImage(colorImages[nextIndex]);
  }

  const selectedColorVariants = variants.filter(
    variant => Number(variant.corId) === Number(selectedColorId)
  );

  const selectedVariant = selectedColorVariants.find(
    variant => Number(variant.tamanhoId) === Number(selectedSizeId)
  );

  const selectedTotal = Object.values(quantities).reduce(
    (total, quantity) => total + Number(quantity),
    0
  );

  const remaining = Math.max(0, minimumKitQuantity - selectedTotal);
  const extraQuantity = Math.max(0, selectedTotal - minimumKitQuantity);

  const calculatedPrice = isKit
    ? kitPrice + extraQuantity * unitPrice
    : selectedVariant
      ? unitQuantity * unitPrice
      : 0;

  if (!product) {
    return (
      <main className="section page-section">
        <Empty text="Produto não encontrado." />
        <Link to="/produtos" className="button button-outline">
          Voltar aos produtos
        </Link>
      </main>
    );
  }

  function changeQuantity(variant, amount) {
    setQuantities(current => {
      const currentQuantity = Number(current[variant.id] || 0);
      const stock = Math.max(0, Number(variant.estoque || 0));

      const nextQuantity = Math.max(
        0,
        Math.min(stock, currentQuantity + amount)
      );

      const updated = { ...current };

      if (nextQuantity === 0) {
        delete updated[variant.id];
      } else {
        updated[variant.id] = nextQuantity;
      }

      return updated;
    });
  }

  function handleAdd() {
    if (isKit) {
      if (selectedTotal <= 0) {
        notify?.('Selecione pelo menos uma peça.');
        return;
      }

      if (selectedTotal < minimumKitQuantity) {
        notify?.(
          `O mínimo para este kit é de ${minimumKitQuantity} peças.`
        );
        return;
      }

      const selections = variants
        .filter(v => Number(quantities[v.id] || 0) > 0)
        .map(v => ({
          variantId: v.id,
          variant: v,
          quantity: Number(quantities[v.id]),
        }));

      if (typeof addKit !== 'function') {
        notify?.('Não foi possível adicionar o kit ao carrinho.');
        return;
      }

      addKit(product, selections, selectedTotal);
      navigate('/carrinho');
      return;
    }

    if (!selectedVariant) {
      notify?.('Selecione uma cor e um tamanho.');
      return;
    }

    if (
      unitQuantity <= 0 ||
      unitQuantity > Number(selectedVariant.estoque)
    ) {
      notify?.('Quantidade indisponível em estoque.');
      return;
    }

    if (typeof add !== 'function') {
      notify?.('Não foi possível adicionar o produto ao carrinho.');
      return;
    }

    add(product, selectedVariant, unitQuantity);
    navigate('/carrinho');
  }

  return (
    <main className="section page-section">
      <button className="back-button" onClick={() => navigate(-1)}>
        <ArrowLeft size={17} />
        Voltar
      </button>

      <div className="product-detail">
        <div className="detail-photo">
          <div
            style={{
              position: 'relative',
              width: '100%',
            }}
            onTouchStart={event => {
              event.currentTarget.dataset.touchStartX =
                event.touches[0].clientX;
            }}
            onTouchEnd={event => {
              const startX = Number(
                event.currentTarget.dataset.touchStartX
              );

              const endX = event.changedTouches[0].clientX;
              const difference = endX - startX;

              if (Math.abs(difference) > 45) {
                changeImage(difference > 0 ? -1 : 1);
              }
            }}
          >
            {activeImage ? (
              <img
                src={imageUrl(activeImage)}
                alt={product.nome}
                style={{
                  width: '100%',
                  display: 'block',
                  objectFit: 'contain',
                }}
              />
            ) : (
              <div className="product-placeholder">
                <span>🎀</span>
                <small>Conforttê</small>
              </div>
            )}

            {colorImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => changeImage(-1)}
                  aria-label="Foto anterior"
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: 42,
                    height: 42,
                    borderRadius: '50%',
                    border: '1px solid #ddd',
                    background: 'rgba(255,255,255,0.92)',
                    color: '#8f1728',
                    display: 'grid',
                    placeItems: 'center',
                    cursor: 'pointer',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                  }}
                >
                  <ChevronLeft size={25} />
                </button>

                <button
                  type="button"
                  onClick={() => changeImage(1)}
                  aria-label="Próxima foto"
                  style={{
                    position: 'absolute',
                    right: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: 42,
                    height: 42,
                    borderRadius: '50%',
                    border: '1px solid #ddd',
                    background: 'rgba(255,255,255,0.92)',
                    color: '#8f1728',
                    display: 'grid',
                    placeItems: 'center',
                    cursor: 'pointer',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                  }}
                >
                  <ChevronRight size={25} />
                </button>

                <span
                  style={{
                    position: 'absolute',
                    bottom: 12,
                    right: 12,
                    padding: '5px 10px',
                    borderRadius: 20,
                    background: 'rgba(0,0,0,0.65)',
                    color: '#fff',
                    fontSize: 13,
                  }}
                >
                  {(activeImageIndex >= 0 ? activeImageIndex : 0) + 1}
                  {' / '}
                  {colorImages.length}
                </span>
              </>
            )}
          </div>

          {colorImages.length > 1 && (
            <div
              className="product-thumbnails"
              style={{
                display: 'flex',
                gap: 8,
                flexWrap: 'wrap',
                marginTop: 12,
              }}
            >
              {colorImages.map((image, index) => (
                <button
                  type="button"
                  key={image.id}
                  onClick={() => setSelectedImage(image)}
                  aria-label={`Selecionar foto ${index + 1}`}
                  aria-pressed={activeImage?.id === image.id}
                  style={{
                    padding: 3,
                    border:
                      activeImage?.id === image.id
                        ? '2px solid #b51f32'
                        : '1px solid #ddd',
                    borderRadius: 8,
                    background: 'transparent',
                    cursor: 'pointer',
                  }}
                >
                  <img
                    src={imageUrl(image)}
                    alt={`${product.nome} - foto ${index + 1}`}
                    style={{
                      width: 64,
                      height: 64,
                      objectFit: 'cover',
                      borderRadius: 5,
                    }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="detail-copy">
          <span className="eyebrow">
            {product.categoria?.nome || 'MODA ÍNTIMA INFANTIL'}
          </span>

          <h1>{product.nome}</h1>

          <div className="detail-price">
            {money(isKit ? kitPrice : unitPrice)}
          </div>

          {isKit && (
            <small>
              Preço do kit com {minimumKitQuantity} peças.
            </small>
          )}

          <p>
            {product.descricao ||
              'Escolha suas cores e tamanhos favoritos.'}
          </p>

          {colors.length > 0 && (
            <section style={{ margin: '20px 0' }}>
              <h3>Escolha a cor</h3>

              <div
                style={{
                  display: 'flex',
                  gap: 10,
                  flexWrap: 'wrap',
                  marginTop: 10,
                }}
              >
                {colors.map(color => (
                  <button
                    type="button"
                    key={color.id}
                    onClick={() => {
                      setSelectedColorId(color.id);
                      setSelectedSizeId(null);
                      setUnitQuantity(1);
                    }}
                    style={{
                      padding: '9px 14px',
                      borderRadius: 20,
                      border:
                        Number(selectedColorId) === Number(color.id)
                          ? '2px solid #b51f32'
                          : '1px solid #ccc',
                      background: '#fff',
                      cursor: 'pointer',
                    }}
                  >
                    {color.codigoHex && (
                      <span
                        style={{
                          display: 'inline-block',
                          width: 13,
                          height: 13,
                          borderRadius: '50%',
                          background: color.codigoHex,
                          border: '1px solid #ccc',
                          marginRight: 7,
                          verticalAlign: 'middle',
                        }}
                      />
                    )}
                    {color.nome}
                  </button>
                ))}
              </div>
            </section>
          )}

          {isKit ? (
            <div className="kit-panel">
              <h2>Monte seu kit</h2>
              <p>
                Escolha as cores e os tamanhos disponíveis.
                A quantidade mínima é de {minimumKitQuantity} peças.
                Peças extras são cobradas pelo preço unitário.
              </p>

              <div className="kit-progress">
                <div className="kit-progress-info">
                  <strong>Peças selecionadas</strong>
                  <strong>{selectedTotal} peça(s)</strong>
                </div>

                <div className="kit-progress-bar">
                  <div
                    className="kit-progress-fill"
                    style={{
                      width: `${Math.min(
                        100,
                        (selectedTotal / minimumKitQuantity) * 100
                      )}%`,
                    }}
                  />
                </div>

                <small>
                  {remaining > 0
                    ? `Faltam ${remaining} peça(s) para atingir o mínimo.`
                    : 'Quantidade mínima atingida!'}
                </small>
              </div>
            </div>
          ) : (
            <div className="kit-panel">
              <h2>Escolha o tamanho</h2>
              <p>Selecione o tamanho e a quantidade desejada.</p>
            </div>
          )}

          {isKit ? (
            <div className="kit-variants">
              {variants.map(variant => {
                const quantity = Number(quantities[variant.id] || 0);
                const stock = Math.max(0, Number(variant.estoque || 0));

                return (
                  <div className="kit-variant-row" key={variant.id}>
                    <div className="kit-variant-info">
                      <strong>
                        {variant.cor?.nome || 'Cor não informada'}
                      </strong>
                      <span>
                        Tamanho: {variant.tamanho?.nome || 'Não informado'}
                      </span>
                      <small>Estoque: {stock} unidade(s)</small>
                    </div>

                    <div className="quantity-control">
                      <button
                        disabled={quantity <= 0}
                        onClick={() => changeQuantity(variant, -1)}
                        aria-label="Diminuir quantidade"
                      >
                        <Minus size={15} />
                      </button>

                      <b>{quantity}</b>

                      <button
                        disabled={stock <= quantity}
                        onClick={() => changeQuantity(variant, 1)}
                        aria-label="Aumentar quantidade"
                      >
                        <Plus size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}

              {variants.length === 0 && (
                <p>Nenhuma combinação cadastrada para este produto.</p>
              )}
            </div>
          ) : (
            <>
              <div
                style={{
                  display: 'flex',
                  gap: 9,
                  flexWrap: 'wrap',
                  margin: '12px 0 20px',
                }}
              >
                {selectedColorVariants.map(variant => (
                  <button
                    type="button"
                    key={variant.id}
                    disabled={Number(variant.estoque) <= 0}
                    onClick={() => {
                      setSelectedSizeId(variant.tamanhoId);
                      setUnitQuantity(1);
                    }}
                    style={{
                      padding: '10px 16px',
                      borderRadius: 8,
                      border:
                        Number(selectedSizeId) === Number(variant.tamanhoId)
                          ? '2px solid #b51f32'
                          : '1px solid #ccc',
                      background: '#fff',
                      opacity: Number(variant.estoque) <= 0 ? 0.45 : 1,
                      cursor: 'pointer',
                    }}
                  >
                    {variant.tamanho?.nome}
                  </button>
                ))}
              </div>

              {selectedVariant && (
                <>
                  <small>
                    Estoque disponível: {selectedVariant.estoque}
                  </small>

                  <div className="quantity-control" style={{ margin: '15px 0' }}>
                    <button
                      disabled={unitQuantity <= 1}
                      onClick={() =>
                        setUnitQuantity(value => Math.max(1, value - 1))
                      }
                      aria-label="Diminuir quantidade"
                    >
                      <Minus size={15} />
                    </button>

                    <b>{unitQuantity}</b>

                    <button
                      disabled={
                        unitQuantity >= Number(selectedVariant.estoque)
                      }
                      onClick={() =>
                        setUnitQuantity(value =>
                          Math.min(
                            Number(selectedVariant.estoque),
                            value + 1
                          )
                        )
                      }
                      aria-label="Aumentar quantidade"
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                </>
              )}
            </>
          )}

          <div className="kit-price-summary">
            <span>{isKit ? 'Total do kit' : 'Total dos produtos'}</span>
            <strong>{money(calculatedPrice)}</strong>

            {isKit && extraQuantity > 0 && (
              <small>
                {extraQuantity} peça(s) adicional(is):{' '}
                {money(extraQuantity * unitPrice)}
              </small>
            )}
          </div>

          <button
            className="button button-red full"
            disabled={
              isKit
                ? selectedTotal <= 0 ||
                  selectedTotal < minimumKitQuantity ||
                  variants.length === 0
                : !selectedVariant ||
                  unitQuantity <= 0 ||
                  unitQuantity > Number(selectedVariant?.estoque || 0)
            }
            onClick={handleAdd}
          >
            <ShoppingBag size={18} />
            {isKit ? 'Adicionar kit ao carrinho' : 'Adicionar ao carrinho'}
          </button>
        </div>
      </div>
    </main>
  );
}

export default ProdutoDetalhe;
