// ARQUIVO PROPOSITALMENTE INSEGURO - componente React (web) para demonstrar o CodeGuard.
import React from "react";

export function Perfil({ usuario }) {
  return (
    <div>
      <h2>{usuario.nome}</h2>
      <div dangerouslySetInnerHTML={{ __html: usuario.bio }} />
    </div>
  );
}

export async function entrar(email, senha) {
  const resposta = await fetch("/api/login", { method: "POST", body: JSON.stringify({ email, senha }) });
  const dados = await resposta.json();
  localStorage.setItem("token", dados.token);
}
