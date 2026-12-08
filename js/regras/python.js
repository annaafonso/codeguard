/* =====================================================================
 * Regras PYTHON                                (PARTE 2 - Integrante 2)
 * ---------------------------------------------------------------------
 * 9 regras. Limitação: a análise é feita linha a linha.
 * Veja o passo a passo em TAREFAS.md.
 * ===================================================================== */

CodeGuard.registrarRegras([
  {
    id: "PY-001",
    nome: "SQL montado por concatenação",
    linguagens: ["python"],
    padrao: /\.execute\(\s*(f["']|("[^"]*"|'[^']*')\s*(\+|%|\.format\())/i,
    severidade: "ALTA",
    owasp: "A03:2021 - Injeção",
    descricao:
      "A consulta SQL é montada juntando texto com valores vindos de variáveis (concatenação, f-string, % ou .format). Se o valor vier do usuário, ele pode alterar a consulta (SQL Injection).",
    recomendacao:
      "Use consultas parametrizadas: escreva marcadores (%s ou ?) na consulta e passe os valores separadamente.",
    exemploCorrecao: 'cursor.execute("SELECT * FROM usuarios WHERE login = %s", (login,))',
  },
  {
    id: "PY-002",
    nome: "Modo debug ativado",
    linguagens: ["python"],
    padrao: /\.run\(.*debug\s*=\s*True/,
    severidade: "MEDIA",
    owasp: "A05:2021 - Configuração de Segurança Incorreta",
    descricao:
      "A aplicação Flask está com debug=True. Em produção, o modo debug expõe detalhes internos e um console que permite executar código no servidor.",
    recomendacao:
      "Desative o debug em produção e controle-o por variável de ambiente.",
    exemploCorrecao: 'app.run(debug=os.environ.get("FLASK_DEBUG") == "1")',
  },
  {
    id: "PY-003",
    nome: "Execução de comando do sistema",
    linguagens: ["python"],
    padrao: /\bos\.(system|popen)\s*\(|\bsubprocess\.\w+\s*\(.*shell\s*=\s*True/,
    severidade: "ALTA",
    owasp: "A03:2021 - Injeção",
    descricao:
      "O comando é interpretado pelo shell. Se incluir dados do usuário, ele pode executar outros comandos no servidor.",
    recomendacao:
      "Use subprocess.run com uma lista de argumentos, sem shell=True, e valide a entrada.",
    exemploCorrecao: "subprocess.run([\"ping\", \"-c\", \"1\", host])",
  },
  {
    id: "PY-004",
    nome: "Uso de eval/exec",
    linguagens: ["python"],
    padrao: /(?<![.\w])(eval|exec)\s*\(/,
    severidade: "ALTA",
    owasp: "A03:2021 - Injeção",
    descricao:
      "eval e exec executam texto como código Python. Com entrada do usuário, permitem controlar o programa.",
    recomendacao:
      "Evite eval/exec. Para ler valores literais, use ast.literal_eval.",
    exemploCorrecao: "valor = ast.literal_eval(texto)",
  },
  {
    id: "PY-005",
    nome: "Desserialização com pickle",
    linguagens: ["python"],
    padrao: /\bpickle\.loads?\s*\(/,
    severidade: "ALTA",
    owasp: "A08:2021 - Falhas de Integridade de Software e Dados",
    descricao:
      "Carregar um pickle de origem não confiável pode executar código arbitrário.",
    recomendacao:
      "Use um formato apenas de dados, como JSON.",
    exemploCorrecao: "dados = json.loads(conteudo)",
  },
  {
    id: "PY-006",
    nome: "yaml.load sem SafeLoader",
    linguagens: ["python"],
    padrao: /\byaml\.load\s*\((?!.*SafeLoader)/,
    severidade: "ALTA",
    owasp: "A08:2021 - Falhas de Integridade de Software e Dados",
    descricao:
      "Sem um carregador seguro, o YAML pode criar objetos arbitrários.",
    recomendacao:
      "Use yaml.safe_load.",
    exemploCorrecao: "config = yaml.safe_load(conteudo)",
  },
  {
    id: "PY-007",
    nome: "Hash fraco (MD5/SHA-1)",
    linguagens: ["python"],
    padrao: /\bhashlib\.(md5|sha1)\s*\(/,
    severidade: "MEDIA",
    owasp: "A02:2021 - Falhas Criptográficas",
    descricao:
      "MD5 e SHA-1 são considerados fracos e não servem para proteger senhas.",
    recomendacao:
      "Para senhas, use um algoritmo lento com salt (scrypt, bcrypt ou Argon2).",
    exemploCorrecao: "hash_senha = generate_password_hash(senha)",
  },
  {
    id: "PY-008",
    nome: "Verificação de certificado TLS desativada",
    linguagens: ["python"],
    padrao: /\b(requests|httpx)\.\w+\s*\(.*verify\s*=\s*False/,
    severidade: "ALTA",
    owasp: "A02:2021 - Falhas Criptográficas",
    descricao:
      "Sem verificar o certificado, um atacante na rede pode interceptar a comunicação.",
    recomendacao:
      "Remova verify=False. Para uma CA própria, informe o arquivo dela em verify.",
    exemploCorrecao: "requests.get(url, timeout=5)",
  },
  {
    id: "PY-009",
    nome: "Serviço exposto em todas as interfaces",
    linguagens: ["python"],
    padrao: /\bhost\s*=\s*["']0\.0\.0\.0["']/,
    severidade: "MEDIA",
    owasp: "A05:2021 - Configuração de Segurança Incorreta",
    descricao:
      "O serviço aceita conexões por qualquer interface de rede da máquina.",
    recomendacao:
      "Em desenvolvimento, use 127.0.0.1. Se precisar expor, proteja com firewall ou proxy.",
    exemploCorrecao: "app.run(host=\"127.0.0.1\")",
  },
]);
