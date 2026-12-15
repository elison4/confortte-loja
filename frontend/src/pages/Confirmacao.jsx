
import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock3,
  AlertCircle,
} from 'lucide-react';

import { money, request } from '../services/api';

function Confirmacao() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState(null);
  const [consultando, setConsultando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    try {
      const pedidoSalvo = JSON.parse(
        sessionStorage.getItem('confortte-last-order') || 'null'
      );

      const numeroUrl = searchParams.get('pedido');

      if (numeroUrl) {
        setOrder({
          ...(pedidoSalvo || {}),
          numero: numeroUrl,
        });
      } else {
        setOrder(pedidoSalvo);
      }
    } catch {
      setOrder(null);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!order?.numero) {
      setConsultando(false);
      return;
    }

    let tentativas = 0;
    let intervalo = null;
    let ativo = true;

    const consultarStatus = async () => {
      try {
        const resultado = await request(
          `/pedidos/status/${encodeURIComponent(order.numero)}`
        );

        if (!ativo) return;

        setStatus(resultado);
        setErro('');

        const pagamentoFinalizado = [
          'APROVADO',
          'RECUSADO',
          'CANCELADO',
          'REEMBOLSADO',
        ].includes(resultado.pagamento);

        if (pagamentoFinalizado) {
          clearInterval(intervalo);
          setConsultando(false);
        }
      } catch {
        if (!ativo) return;

        setErro(
          'Não foi possível consultar o pagamento neste momento.'
        );
      }
    };

    intervalo = setInterval(() => {
      tentativas++;

      if (tentativas >= 24) {
        clearInterval(intervalo);
        setConsultando(false);
        return;
      }

      consultarStatus();
    }, 5000);

    consultarStatus();

    return () => {
      ativo = false;
      clearInterval(intervalo);
    };
  }, [order?.numero]);

  const pagamentoAprovado = status?.pagamento === 'APROVADO';

  const pagamentoRecusado = [
    'RECUSADO',
    'CANCELADO',
    'REEMBOLSADO',
  ].includes(status?.pagamento);

  const voltarParaLoja = () => {
    localStorage.removeItem('confortte-cart');
    sessionStorage.removeItem('confortte-last-order');
    navigate('/produtos');
  };

  return (
    <main className="section page-section payment-result">
      <div
        className={`result-icon ${
          pagamentoAprovado
            ? 'success'
            : pagamentoRecusado
              ? 'error'
              : 'pending'
        }`}
      >
        {pagamentoAprovado ? (
          <CheckCircle2 size={34} />
        ) : pagamentoRecusado ? (
          <AlertCircle size={34} />
        ) : (
          <Clock3 size={34} />
        )}
      </div>

      <span className="eyebrow">
        {pagamentoAprovado
          ? 'PAGAMENTO CONFIRMADO'
          : pagamentoRecusado
            ? 'PAGAMENTO NÃO APROVADO'
            : 'PEDIDO REGISTRADO'}
      </span>

      <h1>
        {pagamentoAprovado
          ? 'Pagamento aprovado!'
          : pagamentoRecusado
            ? 'Pagamento não confirmado'
            : 'Aguardando confirmação do pagamento'}
      </h1>

      <p>
        {pagamentoAprovado
          ? 'Recebemos a confirmação do ambiente de pagamento. Seu pedido foi pago com sucesso!'
          : pagamentoRecusado
            ? 'O ambiente de pagamento informou que o pagamento não foi aprovado. Consulte as informações no ambiente de pagamento.'
            : 'Recebemos seu pedido! Estamos aguardando a confirmação do ambiente de pagamento. A página consulta o status automaticamente.'}
      </p>

      {order && (
        <div className="order-number">
          <small>Número do pedido</small>

          <b>{order.numero}</b>

          {order.total != null && (
            <strong>{money(order.total)}</strong>
          )}

          <span>
            Status do pedido: {status?.status || 'AGUARDANDO_PAGAMENTO'}
          </span>

          <span>
            Pagamento: {status?.pagamento || 'PENDENTE'}
          </span>

          {status?.pagoEm && (
            <span>
              Confirmado em:{' '}
              {new Date(status.pagoEm).toLocaleString('pt-BR')}
            </span>
          )}
        </div>
      )}

      {consultando && !pagamentoAprovado && !pagamentoRecusado && (
        <p>
          <Clock3 size={16} /> Verificando atualização do pagamento...
        </p>
      )}

      {!consultando && !pagamentoAprovado && !pagamentoRecusado && (
        <p>
          A consulta automática foi encerrada. Você pode voltar
          posteriormente para verificar o status do pedido.
        </p>
      )}

      {erro && <p>{erro}</p>}

      <button
        className="button button-red"
        onClick={voltarParaLoja}
      >
        Voltar à loja
      </button>
    </main>
  );
}

export default Confirmacao;
