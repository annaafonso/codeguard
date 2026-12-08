// Versão CORRIGIDA de comentarios_vulneravel.js - o CodeGuard não deve apontar nada aqui.
const apiKey = process.env.API_KEY;

function mostrarComentario(comentario) {
  const caixa = document.getElementById("comentarios");
  const p = document.createElement("p");
  p.textContent = comentario;
  caixa.appendChild(p);
}

const OPERACOES = { somar: (a, b) => a + b, subtrair: (a, b) => a - b };
function calcular(operacao, a, b) {
  return OPERACOES[operacao](a, b);
}
