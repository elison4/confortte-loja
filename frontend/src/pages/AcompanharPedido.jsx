import React, { useEffect, useState } from "react";
import { request } from "../services/api";

const mensagens = {
  AGUARDANDO_PAGAMENTO: ["Aguardando pagamento", "Estamos aguardando a confirmação do pagamento."],
  PAGO: ["Pagamento aprovado", "Seu pagamento foi confirmado! Seu pedido seguirá para preparação."],
  EM_PREPARACAO: ["Em preparação", "Seu pedido está sendo preparado com carinho."],
  PRONTO_PARA_RETIRADA: ["Pronto para retirada!", "Seu pedido está pronto! Você já pode realizar a retirada na loja."],
  ENVIADO: ["Pedido enviado", "Seu pedido foi enviado e está a caminho."],
  ENTREGUE: ["Pedido entregue", "Seu pedido foi entregue. Obrigado pela preferência!"],
  CANCELADO: ["Pedido cancelado", "Este pedido foi cancelado. Entre em contato com a loja se precisar de ajuda."]
};

export default function AcompanharPedido() {
  const [numero, setNumero] = useState("");
  const [pedido, setPedido] = useState(null);
  const [erro, setErro] = useState("");
  const [busy, setBusy] = useState(false);

  async function consultar(e) {
    e.preventDefault();
    if (!numero.trim()) return;
    setBusy(true);
    setErro("");
    setPedido(null);
    try {
      const resultado = await request("/pedidos/status/" + encodeURIComponent(numero.trim()));
      setPedido(resultado);
    } catch (err) {
      setErro(err.message || "Pedido não encontrado. Confira o número informado.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!pedido?.numero) return;
    let ativo = true;

    const atualizar = async () => {
      try {
        const resultado = await request("/pedidos/status/" + encodeURIComponent(pedido.numero));
        if (ativo) setPedido(resultado);
      } catch {
        if (ativo) setErro("Não foi possível atualizar o pedido. Tentaremos novamente.");
      }
    };

    const intervalo = setInterval(atualizar, 10000);
    return () => {
      ativo = false;
      clearInterval(intervalo);
    };
  }, [pedido?.numero]);

  const info = mensagens[pedido?.status] || ["Pedido registrado", "Estamos atualizando seu pedido."];

  return (
    <main className="section page-section payment-result">
      <span className="eyebrow">CONFORTTÊ · PEDIDOS</span>
      <h1>Acompanhar pedido</h1>
      <p>Informe o número do pedido para acompanhar o pagamento e cada etapa da compra.</p>

      <form onSubmit={consultar} className="form-card" style={{maxWidth:480,margin:"25px auto",textAlign:"left"}}>
        <label className="field">
          <span>Número do pedido</span>
          <input value={numero} onChange={e => setNumero(e.target.value)} placeholder="Ex.: CONF-123456" required />
        </label>
        <button className="button button-red full" style={{marginTop:18}} disabled={busy}>
          {busy ? "Consultando..." : "Consultar pedido"}
        </button>
      </form>

      {erro && <p className="form-error">{erro}</p>}

      {pedido && (
        <div className="order-number">
          <small>Número do pedido</small>
          <b>{pedido.numero}</b>
          <strong>{info[0]}</strong>
          <p>{info[1]}</p>
          <span>Pagamento: <strong>{pedido.pagamento}</strong></span>
          {pedido.pagoEm && <span>Confirmado em: {new Date(pedido.pagoEm).toLocaleString("pt-BR")}</span>}
          {!["ENTREGUE","CANCELADO"].includes(pedido.status) && <small>Atualização automática a cada 10 segundos.</small>}
        </div>
      )}
    </main>
  );
}
