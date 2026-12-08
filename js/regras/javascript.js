/* =====================================================================
 * Regras JAVASCRIPT / NODE / REACT / REACT NATIVE           (PARTE 3)
 * ---------------------------------------------------------------------
 * Web (navegador / React): JS-001 a JS-005
 * Servidor (Node):          JS-006 a JS-008
 * Mobile (React Native):   JS-009 a JS-012
 * Categorias: OWASP Top 10 (2021).
 * ===================================================================== */

CodeGuard.registrarRegras([
  // ------------------------------------------------------------------
  // WEB (navegador / React)
  // ------------------------------------------------------------------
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
  {
    id: "JS-003",
    nome: "Uso de document.write (XSS)",
    linguagens: ["javascript"],
    padrao: /\bdocument\.write(ln)?\s*\(/,
    severidade: "ALTA",
    owasp: "A03:2021 - Injeção (XSS)",
    descricao:
      "document.write() escreve HTML diretamente na página. Se o texto tiver dados do usuário (por exemplo, da URL), um atacante pode injetar scripts.",
    recomendacao:
      "Crie os elementos com document.createElement e preencha com textContent.",
    exemploCorrecao:
      'const h1 = document.createElement("h1");\nh1.textContent = "Olá, " + nome;\ndocument.body.appendChild(h1);',
  },
  {
    id: "JS-004",
    nome: "dangerouslySetInnerHTML sem sanitização (XSS no React)",
    linguagens: ["javascript"],
    // Ignora a linha quando o valor passa por DOMPurify.sanitize (evita falso positivo)
    padrao: /dangerouslySetInnerHTML(?!.*DOMPurify\.sanitize)/,
    severidade: "ALTA",
    owasp: "A03:2021 - Injeção (XSS)",
    descricao:
      "O React normalmente escapa o conteúdo, mas dangerouslySetInnerHTML desliga essa proteção. Se o HTML vier do usuário, scripts podem ser executados.",
    recomendacao:
      "Renderize o texto normalmente ({texto}). Se for indispensável exibir HTML, sanitize antes com DOMPurify.",
    exemploCorrecao:
      "<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(bio) }} />\n// ou, melhor ainda: <p>{bio}</p>",
  },
  {
    id: "JS-005",
    nome: "Token ou senha no localStorage",
    linguagens: ["javascript"],
    padrao: /(local|session)Storage\.setItem\s*\(\s*["'`][^"'`]*(token|jwt|senha|password)/i,
    severidade: "MEDIA",
    owasp: "A07:2021 - Falhas de Identificação e Autenticação",
    descricao:
      "Tudo o que está no localStorage/sessionStorage pode ser lido por qualquer script da página. Se houver uma falha de XSS, o atacante rouba o token e assume a sessão do usuário.",
    recomendacao:
      "Guarde o token de sessão em um cookie HttpOnly, Secure e SameSite, definido pelo servidor. Assim o JavaScript da página não consegue lê-lo.",
    exemploCorrecao:
      '// no servidor:\nres.cookie("sessao", token, { httpOnly: true, secure: true, sameSite: "strict" });',
  },

  // ------------------------------------------------------------------
  // SERVIDOR (Node.js / Express)
  // ------------------------------------------------------------------
  {
    id: "JS-006",
    nome: "Execução de comando do sistema com dado montado",
    linguagens: ["javascript"],
    // exec/execSync cujo comando é template string com ${} ou texto concatenado com +
    padrao: /\bexec(Sync)?\s*\(\s*(`[^`]*\$\{|["'][^"']*["']\s*\+)/,
    severidade: "ALTA",
    owasp: "A03:2021 - Injeção",
    descricao:
      "O comando do sistema é montado com dados do programa. Se esses dados vierem do usuário, ele pode acrescentar outros comandos (por exemplo, '; rm -rf /').",
    recomendacao:
      "Use execFile ou spawn, que recebem o programa e os argumentos separados e não passam pelo shell. Valide a entrada com uma lista de valores permitidos.",
    exemploCorrecao: 'execFile("ping", ["-c", "1", host], callback);',
  },
  {
    id: "JS-007",
    nome: "SQL montado com concatenação (SQL Injection)",
    linguagens: ["javascript"],
    padrao: /\.(query|execute)\s*\(\s*(`[^`]*\$\{|["'][^"']*["']\s*\+)/,
    severidade: "ALTA",
    owasp: "A03:2021 - Injeção",
    descricao:
      "A consulta SQL é montada juntando texto com dados do programa. Um usuário pode enviar algo como ' OR '1'='1 e alterar a consulta, lendo ou apagando dados.",
    recomendacao:
      "Use consultas parametrizadas: escreva ? (ou $1) no lugar do valor e passe os valores em uma lista separada.",
    exemploCorrecao: 'db.query("SELECT * FROM usuarios WHERE id = ?", [req.params.id]);',
  },
  {
    id: "JS-008",
    nome: "CORS liberado para qualquer origem",
    linguagens: ["javascript"],
    // origin: "*"  |  header Access-Control-Allow-Origin "*"  |  cors() sem configuração
    padrao: /origin\s*:\s*["']\*["']|Access-Control-Allow-Origin["']\s*,\s*["']\*["']|\bcors\(\s*\)/,
    severidade: "MEDIA",
    owasp: "A05:2021 - Configuração de Segurança Incorreta",
    descricao:
      "A API aceita requisições de qualquer site. Uma página maliciosa pode chamar a API a partir do navegador da vítima e ler as respostas.",
    recomendacao:
      "Informe explicitamente os domínios que podem acessar a API.",
    exemploCorrecao: 'app.use(cors({ origin: "https://meusite.com.br" }));',
  },

  // ------------------------------------------------------------------
  // MOBILE (React Native)
  // ------------------------------------------------------------------
  {
    id: "JS-009",
    nome: "Token ou senha no AsyncStorage (sem criptografia)",
    linguagens: ["javascript"],
    padrao: /AsyncStorage\.setItem\s*\(\s*["'`][^"'`]*(token|jwt|senha|password)/i,
    severidade: "MEDIA",
    owasp: "A02:2021 - Falhas Criptográficas",
    descricao:
      "O AsyncStorage grava os dados sem criptografia no aparelho. Em um celular com root/jailbreak, ou por meio de um backup, o token ou a senha podem ser lidos.",
    recomendacao:
      "Use o armazenamento seguro do sistema (Keychain no iOS, Keystore no Android) por meio do expo-secure-store ou do react-native-keychain.",
    exemploCorrecao: 'await SecureStore.setItemAsync("token", token);',
  },
  {
    id: "JS-010",
    nome: "Comunicação sem TLS (http://)",
    linguagens: ["javascript"],
    // Ignora endereços locais de desenvolvimento (localhost, 127.0.0.1, 10.0.2.2 do emulador Android)
    padrao: /\b(fetch|axios(\.\w+)?)\s*\(\s*["'`]http:\/\/(?!localhost|127\.0\.0\.1|10\.0\.2\.2)/,
    severidade: "MEDIA",
    owasp: "A02:2021 - Falhas Criptográficas",
    descricao:
      "A requisição usa http:// e os dados trafegam sem criptografia. Em uma rede Wi-Fi pública, qualquer pessoa na rede pode ler ou alterar senhas e tokens.",
    recomendacao: "Use sempre https:// para servidores reais.",
    exemploCorrecao: 'fetch("https://api.meuapp.com.br/login", { method: "POST", body });',
  },
  {
    id: "JS-011",
    nome: "WebView aceita qualquer origem",
    linguagens: ["javascript"],
    padrao: /originWhitelist\s*=\s*\{\s*\[\s*["']\*["']/,
    severidade: "MEDIA",
    owasp: "A05:2021 - Configuração de Segurança Incorreta",
    descricao:
      'Com originWhitelist={["*"]}, a WebView do app pode carregar qualquer site, inclusive páginas maliciosas, que passam a rodar dentro do aplicativo.',
    recomendacao: "Liste apenas os domínios que o app realmente precisa abrir.",
    exemploCorrecao: '<WebView source={{ uri: url }} originWhitelist={["https://meuapp.com.br"]} />',
  },
  {
    id: "JS-012",
    nome: "Senha ou token em log",
    linguagens: ["javascript"],
    // Procura a palavra sensível como VALOR registrado (após vírgula, + ou ${), e não dentro do texto da mensagem
    padrao: /console\.(log|info|debug|warn)\s*\(\s*(.*(,|\+|\$\{)\s*)?[\w.]*(senha|password|token|jwt)/i,
    severidade: "BAIXA",
    owasp: "A09:2021 - Falhas de Log e Monitoramento",
    descricao:
      "Uma senha ou token é escrito no log. Logs de apps móveis podem ser lidos por outras ferramentas, e logs de servidor costumam ser vistos por muitas pessoas.",
    recomendacao:
      "Nunca registre credenciais. Registre apenas o evento (por exemplo, 'login realizado') e um identificador não sensível.",
    exemploCorrecao: 'console.log("Login realizado para", usuario.email);',
  },
]);
