import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { money, request } from '../services/api';
import { Field, Empty } from '../components';

function Pedido({ cart, notify }) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const submitLock = useRef(false);

  const [form, setForm] = useState(() => { const inicial = { nome: "", email: "", telefone: "", tipoEntrega: "ENVIO", formaPagamento: "PIX", cep: "", logradouro: "", numero: "", complemento: "", bairro: "", cidade: "", estado: "" }; try { return { ...inicial, ...JSON.parse(localStorage.getItem("confortte-checkout-form") || "{}") }; } catch { return inicial; } });

  const [error, setError] = useState('');
  const [cepLoading, setCepLoading] = useState(false);
  const [cepError, setCepError] = useState('');
  const [frete, setFrete] = useState(null);
  const [freteEstado, setFreteEstado] = useState('');
  const [freteCidade, setFreteCidade] = useState('');
  const [freteLoading, setFreteLoading] = useState(false);
  const [freteError, setFreteError] = useState('');

  const set = (key, value) => {
    setForm(old => ({ ...old, [key]: value }));
  };

  useEffect(() => { localStorage.setItem("confortte-checkout-form", JSON.stringify(form)); }, [form]);

  const itemTotal = item => {
    if (item.type === 'KIT') {
      const extra = Math.max(0, item.totalQty - item.minimumKitQuantity);
      return item.kitPrice + extra * item.unitPrice;
    }

    return item.price * item.qty;
  };

  const subtotal = cart.reduce(
    (sum, item) => sum + itemTotal(item),
    0
  );

  useEffect(() => {
    const cep = form.cep.replace(/\D/g, '');

    setCepError('');

    if (cep.length !== 8) {
      setCepLoading(false);
      return;
    }

    let ativo = true;

    const buscarCep = async () => {
      setCepLoading(true);

      try {
        const resposta = await fetch(
          `https://viacep.com.br/ws/${cep}/json/`
        );

        if (!resposta.ok) {
          throw new Error('Não foi possível consultar o CEP.');
        }

        const dados = await resposta.json();

        if (!ativo) return;

        if (dados.erro) {
          setCepError('CEP não encontrado. Confira os números.');
          return;
        }

        setForm(old => ({
          ...old,
          logradouro: dados.logradouro || '',
          bairro: dados.bairro || '',
          cidade: dados.localidade || '',
          estado: dados.uf || '',
        }));
      } catch {
        if (ativo) {
          setCepError('Erro ao consultar o CEP. Preencha o endereço manualmente.');
        }
      } finally {
        if (ativo) {
          setCepLoading(false);
        }
      }
    };

    buscarCep();

    return () => {
      ativo = false;
    };
  }, [form.cep]);

  useEffect(() => {
    const estado = form.estado.trim().toUpperCase();
    const cidade = form.cidade.trim();

    setFrete(null);
    setFreteEstado('');
    setFreteCidade('');
    setFreteError('');

    if (form.tipoEntrega === 'RETIRADA') {
      setFrete(0);
      setFreteEstado('');
      setFreteCidade('');
      setFreteLoading(false);
      return;
    }

    if (estado.length !== 2 || !cidade) {
      setFreteLoading(false);
      return;
    }

    let ativo = true;

    const consultarFrete = async () => {
      setFreteLoading(true);

      try {
        const resultado = await request(
          `/pedidos/frete?estado=${encodeURIComponent(estado)}&cidade=${encodeURIComponent(cidade)}`
        );

        if (!ativo) return;

        setFrete(Number(resultado.valorFrete));
        setFreteEstado(estado);
        setFreteCidade(cidade);
      } catch (err) {
        if (!ativo) return;

        setFreteError(err.message || 'Não foi possível calcular o frete.');
      } finally {
        if (ativo) {
          setFreteLoading(false);
        }
      }
    };

    consultarFrete();

    return () => {
      ativo = false;
    };
  }, [form.estado, form.cidade, form.tipoEntrega]);

  const freteAtual =
    form.tipoEntrega === 'RETIRADA'
      ? 0
      : freteEstado === form.estado.trim().toUpperCase() &&
        freteCidade === form.cidade.trim()
        ? frete
        : null;

  const totalFinal = subtotal + (freteAtual ?? 0);

  if (!cart.length) {
    return (
      <main className="section page-section">
        <Empty text="Adicione produtos ao carrinho antes de finalizar o pedido.">
          <Link className="button button-red" to="/produtos">
            Ver produtos
          </Link>
        </Empty>
      </main>
    );
  }

  const submit = async event => {
    event.preventDefault();
    if (submitLock.current) return;
    submitLock.current = true;
    setBusy(true);
    setError('');

    try {
      if (form.tipoEntrega === 'ENVIO') {
        const cep = form.cep.replace(/\D/g, '');

        if (cep.length !== 8) {
          throw new Error('Informe um CEP válido com 8 números.');
        }

        if (freteAtual === null || freteLoading) {
          throw new Error('Aguarde o cálculo do frete.');
        }
      }

      const itens = cart.flatMap(item => {
        if (item.type === 'KIT') {
          return item.selections.map(selection => ({
            varianteId: selection.variantId,
            quantidade: selection.quantity,
          }));
        }

        return [{
          varianteId: item.variantId,
          quantidade: item.qty,
        }];
      });

      const body = {
        cliente: {
          nome: form.nome,
          email: form.email,
          telefone: form.telefone,
        },
        tipoEntrega: form.tipoEntrega,
        formaPagamento: form.formaPagamento,
        itens,
      };

      if (form.tipoEntrega === 'ENVIO') {
        body.endereco = {
          cep: form.cep,
          logradouro: form.logradouro,
          numero: form.numero,
          complemento: form.complemento,
          bairro: form.bairro,
          cidade: form.cidade,
          estado: form.estado,
        };
      }

      const fingerprint = JSON.stringify(body);
      const pendingKey = 'confortte-pending-checkout';
      let pending = null;
      try {
        pending = JSON.parse(localStorage.getItem(pendingKey) || 'null');
      } catch {
        localStorage.removeItem(pendingKey);
      }

      let order;
      if (pending && pending.fingerprint === fingerprint && pending.order?.id) {
        order = pending.order;
      } else {
        order = await request('/pedidos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        localStorage.setItem(pendingKey, JSON.stringify({ fingerprint, order }));
      }

      localStorage.setItem(
        'confortte-last-order',
        JSON.stringify(order)
      );
      localStorage.setItem('confortte-checkout-cart-snapshot', JSON.stringify(cart));

      localStorage.setItem(
        'confortte-checkout-total',
        String(totalFinal)
      );

      // Solicita ao backend a criação do checkout no ambiente de pagamento.
      const checkout = await request(`/pedidos/${order.id}/checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!checkout.checkoutUrl) {
        throw new Error('O ambiente de pagamento não retornou o endereço de pagamento.');
      }

      notify('Pedido registrado. Redirecionando para o ambiente de pagamento...');

      // O pagamento acontece no ambiente seguro do ambiente de pagamento.
      window.location.assign(checkout.checkoutUrl);
    } catch (err) {
      setError(err.message || 'Não foi possível iniciar o pagamento.');
    } finally {
      submitLock.current = false;
      setBusy(false);
    }
  };

  return (
    <main className="section page-section checkout-page">
      <div className="page-title">
        <span className="eyebrow">QUASE LÁ</span>
        <h1>Dados do pedido</h1>
        <p>Preencha os dados para registrar sua compra.</p>
      </div>

      <form onSubmit={submit} className="checkout-layout">
        <div className="checkout-fields">
          <section className="form-card">
            <h2>1. Dados do responsável</h2>

            <div className="form-grid">
              <Field
                label="Nome completo"
                required
                value={form.nome}
                onChange={value => set('nome', value)}
              />

              <Field
                label="E-mail"
                type="email"
                required
                value={form.email}
                onChange={value => set('email', value)}
              />

              <Field
                label="Telefone"
                required
                value={form.telefone}
                onChange={value => set('telefone', value)}
              />
            </div>
          </section>

          <section className="form-card">
            <h2>2. Entrega</h2>

            <label className="radio-line">
              <input
                type="radio"
                checked={form.tipoEntrega === 'ENVIO'}
                onChange={() => set('tipoEntrega', 'ENVIO')}
              />
              Receber no endereço
            </label>

            <label className="radio-line">
              <input
                type="radio"
                checked={form.tipoEntrega === 'RETIRADA'}
                onChange={() => set('tipoEntrega', 'RETIRADA')}
              />
              Retirar na loja
            </label>

            {form.tipoEntrega === 'ENVIO' && (
              <div className="form-grid address-grid">
                <Field
                  label="CEP"
                  required
                  value={form.cep}
                  onChange={value => {
                    set('cep', value);
                    setCepError('');
                  }}
                  placeholder="00000-000"
                />

                {cepLoading && (
                  <p>Buscando endereço pelo CEP...</p>
                )}

                {cepError && (
                  <p className="form-error">{cepError}</p>
                )}

                <Field
                  label="Rua / Logradouro"
                  required
                  value={form.logradouro}
                  onChange={value => set('logradouro', value)}
                />

                <Field
                  label="Número"
                  required
                  value={form.numero}
                  onChange={value => set('numero', value)}
                />

                <Field
                  label="Complemento"
                  value={form.complemento}
                  onChange={value => set('complemento', value)}
                />

                <Field
                  label="Bairro"
                  required
                  value={form.bairro}
                  onChange={value => set('bairro', value)}
                />

                <Field
                  label="Cidade"
                  required
                  value={form.cidade}
                  onChange={value => set('cidade', value)}
                />

                <Field
                  label="Estado (UF)"
                  required
                  maxLength="2"
                  value={form.estado}
                  onChange={value => set('estado', value.toUpperCase())}
                />

                {freteLoading && <p>Calculando frete...</p>}

                {freteError && (
                  <p className="form-error">{freteError}</p>
                )}

                {freteAtual !== null && (
                  <p>
                    Frete para {form.estado.toUpperCase()}:{' '}
                    <strong>{money(freteAtual)}</strong>
                  </p>
                )}
              </div>
            )}

            {form.tipoEntrega === 'RETIRADA' && (
              <p>Retirada na loja sem cobrança de frete.</p>
            )}
          </section>

          <section className="form-card">
            <h2>3. Forma de pagamento</h2>

            <label className="payment-choice">
              <input
                type="radio"
                checked={form.formaPagamento === 'PIX'}
                onChange={() => set('formaPagamento', 'PIX')}
              />

              <span>
                <b>PIX</b>
                <small>Pagamento pelo checkout seguro do ambiente de pagamento</small>
              </span>
            </label>

            <label className="payment-choice">
              <input
                type="radio"
                checked={form.formaPagamento === 'CARTAO_CREDITO'}
                onChange={() => set('formaPagamento', 'CARTAO_CREDITO')}
              />

              <span>
                <b>Cartão de crédito</b>
                <small>Pagamento pelo checkout seguro do ambiente de pagamento</small>
              </span>
            </label>

            <div className="gateway-note">
              Ao registrar o pedido, você será direcionado ao ambiente de pagamento
              para concluir o pagamento. Os dados do cartão não são
              armazenados pela loja.
            </div>
          </section>

          {error && <div className="form-error">{error}</div>}
        </div>

        <aside className="order-summary">
          <h2>Seu pedido</h2>

          {cart.map(item => (
            <div
              className="summary-product"
              key={item.type === 'KIT' ? item.cartId : item.variantId}
            >
              <span>
                {item.type === 'KIT'
                  ? `${item.totalQty} peças × ${item.product.nome} (kit)`
                  : `${item.qty} × ${item.product.nome}`}
              </span>

              <b>{money(itemTotal(item))}</b>
            </div>
          ))}

          <div className="summary-total">
            <span>Subtotal</span>
            <b>{money(subtotal)}</b>
          </div>

          <div className="summary-total">
            <span>Frete</span>
            <b>
              {freteLoading
                ? 'Calculando...'
                : freteAtual === null
                  ? 'Aguardando UF'
                  : money(freteAtual)}
            </b>
          </div>

          <div className="summary-total">
            <span>Total</span>
            <b>{money(totalFinal)}</b>
          </div>

          <button
            disabled={
              busy ||
              (form.tipoEntrega === 'ENVIO' &&
                (freteAtual === null || freteLoading))
            }
            className="button button-red full"
            type="submit"
          >
            {busy ? 'Conectando ao ambiente de pagamento...' : 'Continuar para pagamento'}
          </button>

          <small className="summary-disclaimer">
            O frete é calculado por uma tabela fixa por estado.
            O pedido só será confirmado como pago após a validação
            do pagamento pelo backend.
          </small>
        </aside>
      </form>
    </main>
  );
}

export default Pedido;
