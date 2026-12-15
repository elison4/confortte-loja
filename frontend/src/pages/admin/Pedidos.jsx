
import React, { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { request, money } from '../../services/api';
import { AdminHeading, Loading, Empty } from '../../components';

function Pedidos() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    setError('');

    request('/pedidos')
      .then(setOrders)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const change = async (id, status) => {
    try {
      await request(`/pedidos/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      load();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <>
      <AdminHeading
        title="Pedidos"
        subtitle="Consulte as compras e acompanhe o andamento dos pedidos."
      />

      <div className="admin-toolbar">
        <span>{orders.length} pedido(s)</span>

        <button
          className="button button-outline"
          onClick={load}
        >
          <RefreshCw size={16} /> Atualizar
        </button>
      </div>

      {error && <div className="form-error">{error}</div>}

      {loading ? (
        <Loading />
      ) : orders.length === 0 ? (
        <Empty text="Ainda não há pedidos." />
      ) : (
        <div className="orders-list">
          {orders.map(o => (
            <article className="admin-order" key={o.id}>

              <div>
                <b>{o.numero}</b>

                <small>
                  Cliente: {o.cliente?.nome || '—'}
                </small>

                <small>
                  E-mail: {o.cliente?.email || '—'}
                </small>

                <small>
                  Telefone: {o.cliente?.telefone || '—'}
                </small>
              </div>

              <div>
                <b>Produtos do pedido</b>

                {(o.itens || []).map((item, index) => (
                  <small key={item.id || index}>
                    {item.nomeProduto} × {item.quantidade}
                    {' · '}
                    {item.cor || '—'} / {item.tamanho || '—'}
                    {' · '}
                    {money(item.subtotal)}
                  </small>
                ))}
              </div>

              <div>
                <b>Resumo financeiro</b>

                <small>
                  Subtotal: {money(o.subtotal)}
                </small>

                <small>
                  Frete: {money(o.valorFrete)}
                </small>

                <small>
                  Desconto: {money(o.desconto)}
                </small>

                <div className="summary-total">
                  <strong>Total: {money(o.total)}</strong>
                </div>

                <small>
                  Pagamento: {o.pagamento?.status || '—'}
                </small>

                <small>
                  Forma: {o.pagamento?.forma || '—'}
                </small>
              </div>

              <div>
                <b>Entrega</b>

                <small>
                  Tipo: {o.tipoEntrega === 'ENVIO' ? 'Envio' : 'Retirada na loja'}
                </small>

                {o.entrega && o.tipoEntrega === 'ENVIO' && (
                  <>
                    <small>
                      CEP: {o.entrega.cep || '—'}
                    </small>

                    <small>
                      Endereço: {o.entrega.logradouro || '—'}, {o.entrega.numero || '—'}
                    </small>

                    <small>
                      Bairro: {o.entrega.bairro || '—'}
                    </small>

                    <small>
                      Cidade: {o.entrega.cidade || '—'} / {o.entrega.estado || '—'}
                    </small>
                  </>
                )}
              </div>

              <label className="field">
                <span>Status do pedido</span>

                <select
                  value={o.status}
                  onChange={e => change(o.id, e.target.value)}
                >
                  <option value="AGUARDANDO_PAGAMENTO">
                    Aguardando pagamento
                  </option>

                  <option value="PAGO">Pago</option>
                  <option value="EM_PREPARACAO">Em preparação</option>
                  <option value="PRONTO_PARA_RETIRADA">
                    Pronto para retirada
                  </option>
                  <option value="ENVIADO">Enviado</option>
                  <option value="ENTREGUE">Entregue</option>
                  <option value="CANCELADO">Cancelado</option>
                </select>
              </label>

            </article>
          ))}
        </div>
      )}

      <p className="admin-caution">
        A atualização manual do status não confirma um pagamento.
        Marque como pago somente após confirmação verificada no gateway.
      </p>
    </>
  );
}

export default Pedidos;

