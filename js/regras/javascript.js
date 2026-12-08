/* =====================================================================
 * Regras JAVASCRIPT / NODE / REACT / REACT NATIVE (PARTE 3 - Integrante 3)
 * ---------------------------------------------------------------------
 * Já existem 2 regras de exemplo. Meta: chegar a pelo menos 8.
 * Ideias: document.write, dangerouslySetInnerHTML, child_process.exec,
 * SQL com template string `...${}` em query(), cors origin "*",
 * fetch("http://..."), AsyncStorage guardando token/senha,
 * WebView com originWhitelist={["*"]}, console.log de senha/token.
 * Veja o passo a passo em TAREFAS.md.
 * ===================================================================== */

CodeGuard.registrarRegras([
  {
    id: "JS-001",
    nome: "Renderização com innerHTML (XSS)",
    linguagens: ["javascript"],
    padrao: /\.(inner|outer)HTML\s*\+?=/,
    severidade: "ALTA",
    owasp: "A03:2021 - Injeção (XSS)",
    descricao:
      "O conteúdo é inserido na página com innerHTML/outerHTML. Se o valor vier do usuário, tags como <script> ou <img onerror> serão interpretadas e executadas (XSS).",
    recomendacao:
      "Use textContent para inserir texto. Se precisar de HTML, sanitize antes (por exemplo, com DOMPurify).",
    exemploCorrecao: "elemento.textContent = comentario;",
  },
  {
    id: "JS-002",
    nome: "Uso de eval",
    linguagens: ["javascript"],
    padrao: /\beval\s*\(|new\s+Function\s*\(/,
    severidade: "ALTA",
    owasp: "A03:2021 - Injeção",
    descricao:
      "eval() e new Function() executam texto como código. Se o texto tiver qualquer parte vinda do usuário, ele consegue executar código arbitrário.",
    recomendacao:
      "Evite eval. Para ler dados, use JSON.parse; para lógica dinâmica, use um mapa de funções permitidas.",
    exemploCorrecao: "const dados = JSON.parse(textoRecebido);",
  },
]);
