import React, { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { request } from '../../services/api';

export default function AlterarSenha() {
  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function salvar(event) {
    event.preventDefault();
    setErro('');
    setSucesso('');

    if (novaSenha.length < 8) {
      setErro('A nova senha precisa ter pelo menos 8 caracteres.');
      return;
    }

    if (novaSenha !== confirmacao) {
      setErro('A confirmação não corresponde à nova senha.');
      return;
    }

    if (senhaAtual === novaSenha) {
      setErro('A nova senha deve ser diferente da atual.');
      return;
    }

    setCarregando(true);

    try {
      const resultado = await request('/auth/alterar-senha', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ senhaAtual, novaSenha }),
      });

      setSenhaAtual('');
      setNovaSenha('');
      setConfirmacao('');
      setSucesso(resultado.mensagem || 'Senha alterada com sucesso.');
    } catch (e) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <section>
      <header className="admin-heading">
        <span className="eyebrow">SEGURANÇA DA CONTA</span>
        <h1>Alterar minha senha</h1>
        <p>Atualize a senha de acesso ao painel administrativo.</p>
      </header>

      <div className="admin-panel password-panel">
        <div className="password-title">
          <KeyRound />
          <h2>Nova senha de acesso</h2>
        </div>

        <p className="password-description">
          Informe sua senha atual para cadastrar uma nova senha.
        </p>

        <form className="password-form" onSubmit={salvar}>
          <label className="field">
            Senha atual
            <input
              type="password"
              autoComplete="current-password"
              value={senhaAtual}
              onChange={(e) => setSenhaAtual(e.target.value)}
              required
            />
          </label>

          <label className="field">
            Nova senha
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={novaSenha}
              onChange={(e) => setNovaSenha(e.target.value)}
              required
            />
            <small>Mínimo de 8 caracteres.</small>
          </label>

          <label className="field">
            Confirmar nova senha
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={confirmacao}
              onChange={(e) => setConfirmacao(e.target.value)}
              required
            />
          </label>

          {erro && <div className="form-error">{erro}</div>}
          {sucesso && <div className="password-success">{sucesso}</div>}

          <button
            className="button button-red"
            type="submit"
            disabled={carregando}
          >
            {carregando ? 'Salvando...' : 'Salvar nova senha'}
          </button>
        </form>
      </div>
    </section>
  );
}
