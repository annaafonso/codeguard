/* =====================================================================
 * Regras GERAIS: valem para todas as linguagens ("*")       (PARTE 1)
 * ===================================================================== */

CodeGuard.registrarRegras([
  {
    id: "GEN-001",
    nome: "Segredo hardcoded",
    linguagens: ["*"],
    padrao: /\w*(password|passwd|pwd|senha|secret|api[_-]?key|access[_-]?key|token)\w*["']?\s*(=|:|=>)\s*["'][^"']{4,}["']/i,
    severidade: "ALTA",
    owasp: "A07:2021 - Falhas de Identificação e Autenticação",
    descricao:
      "Há uma senha, chave de API ou token escrito diretamente no código. Qualquer pessoa com acesso ao código (ou ao repositório) passa a ter acesso a essa credencial.",
    recomendacao:
      "Guarde segredos em variáveis de ambiente ou em um cofre de segredos e leia-os em tempo de execução. Troque a credencial exposta.",
    exemploCorrecao: 'API_KEY = os.environ["API_KEY"]   // Python\nconst apiKey = process.env.API_KEY;  // Node',
  },
  {
    id: "GEN-002",
    nome: "Chave privada no código",
    linguagens: ["*"],
    padrao: /-----BEGIN (RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----/,
    severidade: "ALTA",
    owasp: "A02:2021 - Falhas Criptográficas",
    descricao:
      "Uma chave privada está embutida no código-fonte. Com ela, um atacante pode se passar pelo sistema ou decifrar dados protegidos.",
    recomendacao:
      "Remova a chave do código e do histórico do repositório, gere um novo par de chaves e carregue-a de um arquivo protegido ou cofre de segredos.",
    exemploCorrecao: "chave = open(os.environ['CAMINHO_CHAVE']).read()",
  },
]);
