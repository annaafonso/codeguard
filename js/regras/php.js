/* =====================================================================
 * Regras PHP                                   (PARTE 2 - Integrante 2)
 * ---------------------------------------------------------------------
 * 7 regras. Limitação: a análise é feita linha a linha.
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
  {
    id: "PHP-003",
    nome: "Hash fraco para senha",
    linguagens: ["php"],
    padrao: /\b(md5|sha1)\s*\([^;]*(senha|password|passwd|pwd)/i,
    severidade: "ALTA",
    owasp: "A02:2021 - Falhas Criptográficas",
    descricao:
      "MD5 e SHA-1 são rápidos demais para proteger senhas.",
    recomendacao:
      "Use password_hash para gravar e password_verify para conferir.",
    exemploCorrecao: "$hash = password_hash($senha, PASSWORD_DEFAULT);",
  },
  {
    id: "PHP-004",
    nome: "Inclusão de arquivo controlada pelo usuário",
    linguagens: ["php"],
    padrao: /\b(include|require)(_once)?\b[^;]*\$_(GET|POST|REQUEST|COOKIE)/i,
    severidade: "ALTA",
    owasp: "A03:2021 - Injeção",
    descricao:
      "O usuário escolhe qual arquivo será incluído, podendo ler ou executar arquivos indevidos.",
    recomendacao:
      "Use uma lista fixa de páginas permitidas.",
    exemploCorrecao: "include $paginas[$_GET[\"p\"]] ?? \"home.php\";",
  },
  {
    id: "PHP-005",
    nome: "Execução de comando do sistema",
    linguagens: ["php"],
    padrao: /(?<![>:\w$])(exec|system|shell_exec|passthru|popen|proc_open)\s*\(/i,
    severidade: "ALTA",
    owasp: "A03:2021 - Injeção",
    descricao:
      "A função executa comandos no servidor. Com dados do usuário, permite injeção de comandos.",
    recomendacao:
      "Evite chamar o shell. Se for necessário, valide a entrada e use escapeshellarg.",
    exemploCorrecao: "$ok = checkdnsrr($dominio, \"A\");",
  },
  {
    id: "PHP-006",
    nome: "Desserialização de dado do usuário",
    linguagens: ["php"],
    padrao: /\bunserialize\s*\(\s*\$_(GET|POST|REQUEST|COOKIE)/i,
    severidade: "ALTA",
    owasp: "A08:2021 - Falhas de Integridade de Software e Dados",
    descricao:
      "Desserializar dados da requisição permite a injeção de objetos.",
    recomendacao:
      "Use json_decode para dados externos.",
    exemploCorrecao: "$dados = json_decode($_COOKIE[\"dados\"], true);",
  },
  {
    id: "PHP-007",
    nome: "Comparação de senha em texto puro",
    linguagens: ["php"],
    padrao: /\$\w*(senha|password|pwd)\w*\s*[!=]==?\s*\$|\$_(POST|GET|REQUEST)\[\s*["'](senha|password|pwd)["']\s*\]\s*[!=]==?/i,
    severidade: "ALTA",
    owasp: "A07:2021 - Falhas de Identificação e Autenticação",
    descricao:
      "A senha é comparada diretamente, o que indica armazenamento em texto puro.",
    recomendacao:
      "Grave o hash com password_hash e confira com password_verify.",
    exemploCorrecao: "if (password_verify($_POST[\"senha\"], $hash)) { }",
  },
]);
