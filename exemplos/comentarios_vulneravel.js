// ARQUIVO PROPOSITALMENTE INSEGURO - usado só para demonstrar o CodeGuard.
const API_KEY = "sk_test_1234567890abcdef";

function mostrarComentario(comentario) {
  const caixa = document.getElementById("comentarios");
  caixa.innerHTML += "<p>" + comentario + "</p>";
}

function calcular(expressao) {
  return eval(expressao);
}

function saudar() {
  const nome = new URLSearchParams(location.search).get("nome");
  document.write("<h1>Olá, " + nome + "</h1>");
}
