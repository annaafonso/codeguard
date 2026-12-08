/* =====================================================================
 * CodeGuard - Motor de análise estática                     (PARTE 1)
 * ---------------------------------------------------------------------
 * O motor NÃO sabe nada da interface. Ele só:
 *   1. guarda o catálogo de regras;
 *   2. descobre a linguagem de um arquivo/trecho;
 *   3. aplica as regras linha a linha e devolve os achados.
 *
 * As regras ficam em js/regras/*.js e se registram com
 *   CodeGuard.registrarRegras([...])
 * ===================================================================== */

const CodeGuard = (() => {
  const regras = [];

  // Extensão do arquivo -> linguagem
  const EXTENSOES = {
    py: "python",
    js: "javascript", jsx: "javascript", mjs: "javascript", cjs: "javascript",
    ts: "javascript", tsx: "javascript",
    php: "php",
  };

  // Nome bonito de cada linguagem (usado na interface)
  const LINGUAGENS = {
    python: "Python",
    javascript: "JavaScript / Node / React",
    php: "PHP",
  };

  const SEVERIDADES = ["ALTA", "MEDIA", "BAIXA"];
  const CAMPOS_OBRIGATORIOS = [
    "id", "nome", "linguagens", "padrao", "severidade",
    "owasp", "descricao", "recomendacao",
  ];

  /** Adiciona regras ao catálogo, validando o formato de cada uma. */
  function registrarRegras(lista) {
    lista.forEach((regra) => {
      const faltando = CAMPOS_OBRIGATORIOS.filter((c) => !(c in regra));
      if (faltando.length) {
        console.error(`[CodeGuard] Regra ${regra.id || "(sem id)"} ignorada. Faltam: ${faltando.join(", ")}`);
        return;
      }
      if (!(regra.padrao instanceof RegExp)) {
        console.error(`[CodeGuard] Regra ${regra.id}: "padrao" precisa ser uma expressão regular (/.../).`);
        return;
      }
      if (!SEVERIDADES.includes(regra.severidade)) {
        console.error(`[CodeGuard] Regra ${regra.id}: severidade deve ser ALTA, MEDIA ou BAIXA.`);
        return;
      }
      if (regras.some((r) => r.id === regra.id)) {
        console.error(`[CodeGuard] Regra ${regra.id} duplicada; a segunda foi ignorada.`);
        return;
      }
      regras.push({ ativa: true, ...regra });
    });
  }

  function listarRegras() {
    return regras.slice();
  }

  /** Liga/desliga uma regra (usado pela aba Regras). */
  function definirRegraAtiva(id, ativa) {
    const regra = regras.find((r) => r.id === id);
    if (regra) regra.ativa = ativa;
  }

  function detectarLinguagemPorNome(nomeArquivo) {
    const ext = nomeArquivo.split(".").pop().toLowerCase();
    return EXTENSOES[ext] || null;
  }

  /** Palpite simples para trechos colados (sem nome de arquivo). */
  function detectarLinguagemPorConteudo(codigo) {
    if (/<\?php/.test(codigo) || /\$_(GET|POST|REQUEST)/.test(codigo)) return "php";
    if (/^\s*(def |import |from \S+ import |class \w+.*:\s*$)/m.test(codigo)) return "python";
    return "javascript";
  }

  /**
   * Analisa um código e devolve a lista de achados.
   * @param {string} codigo     conteúdo do arquivo/trecho
   * @param {string} linguagem  "python" | "javascript" | "php"
   * @param {string} origem     nome do arquivo (ou "trecho colado")
   */
  function analisar(codigo, linguagem, origem = "trecho colado") {
    const linhas = codigo.split(/\r?\n/);
    const aplicaveis = regras.filter(
      (r) => r.ativa && (r.linguagens.includes("*") || r.linguagens.includes(linguagem))
    );
    const achados = [];

    aplicaveis.forEach((regra) => {
      // Recria a regex sem a flag "g" para que test() não guarde estado entre linhas
      const re = new RegExp(regra.padrao.source, regra.padrao.flags.replace("g", ""));
      linhas.forEach((texto, i) => {
        if (texto.includes("codeguard-ignore")) return; // supressão manual
        if (re.test(texto)) {
          achados.push({
            regraId: regra.id,
            nome: regra.nome,
            severidade: regra.severidade,
            owasp: regra.owasp,
            descricao: regra.descricao,
            recomendacao: regra.recomendacao,
            exemploCorrecao: regra.exemploCorrecao || "",
            arquivo: origem,
            linguagem,
            linha: i + 1,
            trecho: texto.trim(),
          });
        }
      });
    });

    achados.sort(
      (a, b) => SEVERIDADES.indexOf(a.severidade) - SEVERIDADES.indexOf(b.severidade) || a.linha - b.linha
    );
    return achados;
  }

  /**
   * Analisa vários arquivos de uma vez.
   * @param {{nome: string, conteudo: string, linguagem?: string}[]} arquivos
   * @returns {{arquivos: object[], achados: object[], ignorados: string[], data: string}}
   */
  function analisarArquivos(arquivos) {
    const resultado = { arquivos: [], achados: [], ignorados: [], data: new Date().toISOString() };
    arquivos.forEach((arq) => {
      const linguagem = arq.linguagem || detectarLinguagemPorNome(arq.nome);
      if (!linguagem) {
        resultado.ignorados.push(arq.nome);
        return;
      }
      resultado.arquivos.push({ nome: arq.nome, linguagem, linhas: arq.conteudo.split(/\r?\n/) });
      resultado.achados.push(...analisar(arq.conteudo, linguagem, arq.nome));
    });
    return resultado;
  }

  return {
    LINGUAGENS,
    SEVERIDADES,
    registrarRegras,
    listarRegras,
    definirRegraAtiva,
    detectarLinguagemPorNome,
    detectarLinguagemPorConteudo,
    analisar,
    analisarArquivos,
  };
})();

// Permite usar o motor no Node.js (testes/testar.js)
if (typeof module !== "undefined") module.exports = CodeGuard;
