import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { money, imageOf, imageUrl } from '../services/api';
import { Empty } from '../components';

function Carrinho({ cart, changeQty, remove }) {
  const getKitTotal = (item) => {
    const minimum = Number(item.minimumKitQuantity || 10);
    const kitPrice = Number(item.kitPrice || 0);
    const unitPrice = Number(item.unitPrice || 0);
    const totalQuantity = Number(item.totalQty || 0);

    const extraQuantity = Math.max(0, totalQuantity - minimum);

    return kitPrice + extraQuantity * unitPrice;
  };

  const total = cart.reduce((sum, item) => {
    if (item.type === 'KIT') {
      return sum + getKitTotal(item);
    }

    return sum + Number(item.price) * Number(item.qty);
  }, 0);

  return (
    <main className="section page-section">
      <div className="page-title">
        <span className="eyebrow">SUA SELEÇÃO</span>
        <h1>Carrinho</h1>
        <p>Confira os produtos antes de continuar.</p>
      </div>

      {!cart.length ? (
        <Empty text="Seu carrinho está vazio.">
          <Link className="button button-red" to="/produtos">
            Ver produtos
          </Link>
        </Empty>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {cart.map((item) => {
              const isKit = item.type === 'KIT';

              return (
                <article
                  className="cart-item"
                  key={isKit ? item.cartId : item.variantId}
                >
                  <div className="cart-item-photo">
                    {imageOf(item.product) ? (
                      <img
                        src={imageUrl(imageOf(item.product))}
                        alt={item.product.nome}
                      />
                    ) : (
                      <span>🎀</span>
                    )}
                  </div>

                  <div className="cart-item-main">
                    <b>{item.product.nome}</b>

                    {isKit ? (
                      <>
                        <small>
                          Kit com {item.totalQty} peça(s)
                        </small>

                        <div className="kit-cart-variants">
                          {item.selections.map((selection) => (
                            <small key={selection.variantId}>
                              {selection.variant.cor?.nome || 'Cor não informada'}
                              {' · '}
                              {selection.variant.tamanho?.nome || 'Tamanho não informado'}
                              {' · '}
                              {selection.quantity} unidade(s)
                            </small>
                          ))}
                        </div>

                        <small>
                          Preço do kit: {money(item.kitPrice)}
                        </small>

                        {item.totalQty > item.minimumKitQuantity && (
                          <small>
                            Peças adicionais:{' '}
                            {item.totalQty - item.minimumKitQuantity}
                            {' · '}
                            {money(
                              (item.totalQty - item.minimumKitQuantity) *
                              item.unitPrice
                            )}
                          </small>
                        )}

                        <strong>{money(getKitTotal(item))}</strong>
                      </>
                    ) : (
                      <>
                        <small>
                          {item.variant.cor?.nome} · {item.variant.tamanho?.nome}
                        </small>

                        <strong>{money(item.price)}</strong>

                        <div className="quantity-control">
                          <button
                            onClick={() => changeQty(item.variantId, -1)}
                            disabled={item.qty <= 1}
                          >
                            −
                          </button>

                          <b>{item.qty}</b>

                          <button
                            onClick={() => changeQty(item.variantId, 1)}
                            disabled={item.qty >= item.variant.estoque}
                          >
                            +
                          </button>
                        </div>
                      </>
                    )}
                  </div>

                  <button
                    className="remove-button"
                    onClick={() =>
                      remove(isKit ? item.cartId : item.variantId)
                    }
                    aria-label="Remover"
                  >
                    <Trash2 size={18} />
                  </button>
                </article>
              );
            })}
          </div>

          <aside className="order-summary">
            <h2>Resumo do pedido</h2>

            <div>
              <span>Subtotal</span>
              <b>{money(total)}</b>
            </div>

            <div>
              <span>Frete</span>
              <small>Calculado conforme entrega</small>
            </div>

            <div className="summary-total">
              <span>Total parcial</span>
              <b>{money(total)}</b>
            </div>

            <p>
              O valor final de entrega será informado antes da confirmação
              do pagamento.
            </p>

            <Link className="button button-red full" to="/pedido">
              Continuar para pagamento
            </Link>

            <Link className="continue-link" to="/produtos">
              Continuar comprando
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}

export default Carrinho;
