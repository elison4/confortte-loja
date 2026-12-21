import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock3, AlertCircle } from 'lucide-react';
import { money, request } from '../services/api';

const statusInfo = {
  AGUARDANDO_PAGAMENTO: ["Aguardando pagamento", "Recebemos seu pedido! Estamos aguardando a confirmação do pagamento."],
  PAGO: ["Pagamento confirmado!", "O pagamento foi aprovado! Seu pedido foi recebido e seguirá para preparação."],
  EM_PREPARACAO: ["Seu pedido está em preparação!", "Pagamento confirmado! Estamos preparando seu pedido com carinho."],
  PRONTO_PARA_RETIRADA: ["Pedido pronto para retirada!", "Seu pedido está pronto! Você já pode realizar a retirada na loja."],
  ENVIADO: ["Pedido enviado!", "Seu pedido foi enviado e está a caminho."],
  ENTREGUE: ["Pedido entregue!", "Seu pedido foi entregue. Obrigado pela preferência!"],
  CANCELADO: ["Pedido cancelado", "Este pedido foi cancelado. Entre em contato com a loja se precisar de ajuda."]
};

function Confirmacao() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState(null);
  const [consultando, setConsultando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    try {
      const pedidoSalvo = JSON.parse(localStorage.getItem('confortte-last-order') || 'null');
      const numeroUrl = searchParams.get('pedido');

      if (numeroUrl) {
        setOrder({ ...(pedidoSalvo || {}), numero: numeroUrl });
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

    let ativo = true;

    const consultarStatus = async () => {
      try {
        const resultado = await request(`/pedidos/status/${encodeURIComponent(order.numero)}`);
        if (!ativo) return;

        setStatus(resultado);
        setErro('');

        const pedidoFinalizado = ['ENTREGUE', 'CANCELADO'].includes(resultado.status);
        const pagamentoEncerradoSemAprovacao = ['RECUSADO', 'CANCELADO', 'REEMBOLSADO'].includes(resultado.pagamento);

        if (pedidoFinalizado || pagamentoEncerradoSemAprovacao) {
          setConsultando(false);
        } else {
          setConsultando(true);
        }
      } catch {
        if (ativo) setErro('Não foi possível atualizar as informações neste momento. Tentaremos novamente.');
      }
    };

    consultarStatus();
    const intervalo = setInterval(consultarStatus, 10000);

    return () => {
      ativo = false;
      clearInterval(intervalo);
    };
  }, [order?.numero]);

  const pagamentoAprovado = status?.pagamento === 'APROVADO';
  const pagamentoRecusado = ['RECUSADO', 'CANCELADO', 'REEMBOLSADO'].includes(status?.pagamento);
  const info = statusInfo[status?.status] || statusInfo.AGUARDANDO_PAGAMENTO;

  const titulo = pagamentoRecusado
    ? 'Pagamento não confirmado'
    : info[0];

  const mensagem = pagamentoRecusado
    ? 'O pagamento não foi aprovado. Consulte o ambiente de pagamento para mais informações.'
    : pagamentoAprovado
      ? info[1]
      : 'Recebemos seu pedido! Assim que o pagamento for confirmado, atualizaremos esta página automaticamente.';

  return (
    <main className="section page-section payment-result">
      <div className={`result-icon ${pagamentoRecusado ? 'error' : pagamentoAprovado ? 'success' : 'pending'}`}>
        {pagamentoRecusado ? <AlertCircle size={34} /> : pagamentoAprovado ? <CheckCircle2 size={34} /> : <Clock3 size={34} />}
      </div>

      <span className="eyebrow">
        {pagamentoRecusado ? 'PAGAMENTO NÃO APROVADO' : pagamentoAprovado ? 'PAGAMENTO CONFIRMADO' : 'PEDIDO REGISTRADO'}
      </span>

      <h1>{titulo}</h1>
      <p>{mensagem}</p>

      {order && (
        <div className="order-number">
          <small>Número do pedido</small>
          <b>{order.numero}</b>
          <p style={{fontSize:"0.9rem",margin:"10px 0"}}>Copie e guarde este código para acompanhar o status do seu pedido na aba Acompanhar pedido.</p>
          <button type="button" className="button" onClick={() => navigator.clipboard.writeText(order.numero)}>Copiar código do pedido</button>

          {order.total != null && <strong>{money(order.total)}</strong>}

          <span>Status do pedido: <strong>{statusInfo[status?.status]?.[0] || 'Aguardando pagamento'}</strong></span>
          <span>Pagamento: <strong>{status?.pagamento || 'PENDENTE'}</strong></span>

          {status?.pagoEm && (
            <span>Confirmado em: {new Date(status.pagoEm).toLocaleString('pt-BR')}</span>
          )}
        </div>
      )}

      {consultando && (
        <p><Clock3 size={16} /> {pagamentoAprovado ? 'Acompanhando as atualizações do seu pedido...' : 'Verificando a confirmação do pagamento...'}</p>
      )}

      {!consultando && pagamentoAprovado && status?.status === 'ENTREGUE' && (
        <p>Este pedido foi finalizado.</p>
      )}

      {erro && <p>{erro}</p>}

      {order?.numero && (
        <p>Você também pode acompanhar todas as etapas pela página Acompanhar pedido.</p>
      )}

      <button className="button button-red" onClick={() => navigate('/acompanhar-pedido')}>
        Acompanhar pedido
      </button>

      <button className="button" onClick={() => navigate('/produtos')}>
        Voltar à loja
      </button>
    </main>
  );
}

export default Confirmacao;
