import React, { useState } from "react";
import { request } from "../services/api";

export default function AcompanharPedido() {
  const [numero, setNumero] = useState("");
  const [pedido, setPedido] = useState(null);
  const [erro, setErro] = useState("");
  const [busy, setBusy] = useState(false);
  const consultar = async (e) => {
    e.preventDefault();
    if (!numero.trim()) return;
    setBusy(true); setErro(""); setPedido(null);
    try { const resultado = await request("/pedidos/status/" + encodeURIComponent(numero.trim())); setPedido(resultado); }
    catch (err) { setErro(err.message || "Pedido nao encontrado. Confira o numero informado."); }
    finally { setBusy(false); }
  };
  return <main className="section page-section payment-result"><span className="eyebrow">CONFORTTE · PEDIDOS</span><h1>Acompanhar pedido</h1><p>Informe o numero do pedido para consultar a situacao da compra e do pagamento.</p><form onSubmit={consultar} className="form-card" style={{maxWidth:480,margin:"25px auto",textAlign:"left"}}><label className="field"><span>Numero do pedido</span><input value={numero} onChange={e=>setNumero(e.target.value)} placeholder="Ex.: CONF-123456" required /></label><button className="button button-red full" style={{marginTop:18}} disabled={busy}>{busy ? "Consultando..." : "Consultar pedido"}</button></form>{erro && <p className="form-error">{erro}</p>}{pedido && <div className="order-number"><small>Numero do pedido</small><b>{pedido.numero}</b><span>Status do pedido: <strong>{pedido.status}</strong></span><span>Pagamento: <strong>{pedido.pagamento}</strong></span>{pedido.pagoEm && <span>Confirmado em: {new Date(pedido.pagoEm).toLocaleString("pt-BR")}</span>}</div>}</main>;
}
