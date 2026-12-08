// Versão CORRIGIDA de perfil_vulneravel.jsx - o CodeGuard não deve apontar nada aqui.
import React from "react";
import DOMPurify from "dompurify";

export function Perfil({ usuario }) {
  return (
    <div>
      <h2>{usuario.nome}</h2>
      <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(usuario.bio) }} />
    </div>
  );
}

// O servidor devolve o token em um cookie HttpOnly; o JavaScript da página não o manipula.
export async function entrar(email, senha) {
  await fetch("/api/login", { method: "POST", credentials: "include", body: JSON.stringify({ email, senha }) });
}
