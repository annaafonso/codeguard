/* =====================================================================
 * Regras PYTHON                                (PARTE 2 - Integrante 2)
 * ---------------------------------------------------------------------
 * Já existem 2 regras de exemplo. Meta: chegar a pelo menos 6.
 * Ideias: os.system / subprocess(shell=True), eval/exec, pickle.loads,
 * yaml.load sem SafeLoader, hashlib.md5/sha1 em senhas,
 * verify=False em requests, host="0.0.0.0".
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
]);
