/* =====================================================================
 * Regras PHP                                   (PARTE 2 - Integrante 2)
 * ---------------------------------------------------------------------
 * Já existem 2 regras de exemplo. Meta: chegar a pelo menos 5.
 * Ideias: md5()/sha1() em senha, include/require com $_GET,
 * exec/system/shell_exec, comparação de senha com ==, unserialize($_...).
 * Veja o passo a passo em TAREFAS.md.
 * ===================================================================== */

CodeGuard.registrarRegras([
  {
    id: "PHP-001",
    nome: "SQL com dado direto da requisição",
    linguagens: ["php"],
    padrao: /(mysqli_query|mysql_query|->query|->exec)\s*\(.*(\$_(GET|POST|REQUEST|COOKIE)|["']\s*\.\s*\$\w+)/i,
    severidade: "ALTA",
    owasp: "A03:2021 - Injeção",
    descricao:
      "A consulta SQL usa diretamente dados da requisição ($_GET, $_POST...) ou concatena variáveis. Um atacante pode alterar a consulta (SQL Injection).",
    recomendacao:
      "Use prepared statements (PDO ou mysqli) com parâmetros, nunca concatenação.",
    exemploCorrecao:
      '$stmt = $pdo->prepare("SELECT * FROM usuarios WHERE login = ?");\n$stmt->execute([$_POST["login"]]);',
  },
  {
    id: "PHP-002",
    nome: "Saída sem escape (XSS)",
    linguagens: ["php"],
    padrao: /\b(echo|print)\b(?!.*\b(htmlspecialchars|htmlentities)\s*\()[^;]*\$_(GET|POST|REQUEST|COOKIE)/i,
    severidade: "ALTA",
    owasp: "A03:2021 - Injeção (XSS)",
    descricao:
      "Um dado vindo do usuário é impresso na página sem tratamento. Se ele contiver <script>, o código será executado no navegador de quem acessar (XSS).",
    recomendacao:
      "Escape a saída com htmlspecialchars antes de imprimir.",
    exemploCorrecao: 'echo htmlspecialchars($_GET["nome"], ENT_QUOTES, "UTF-8");',
  },
]);
