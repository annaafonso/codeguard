/* =====================================================================
 * CodeGuard - Exportação de relatório           (PARTE 4 - Integrante 4)
 * ---------------------------------------------------------------------
 * As três funções abaixo recebem o resultado da última análise
 * (ou null, se ainda não houve análise). Formato do resultado:
 *
 * {
 *   data: "2026-12-08T03:00:00.000Z",
 *   arquivos: [{ nome, linguagem, linhas: [...] }],
 *   ignorados: ["arquivo.txt"],
 *   achados: [{
 *     regraId, nome, severidade, owasp, descricao, recomendacao,
 *     exemploCorrecao, arquivo, linguagem, linha, trecho
 *   }]
 * }
 *
 * Veja o passo a passo em TAREFAS.md.
 * ===================================================================== */

const Relatorio = (() => {
  function avisar(texto) {
    document.getElementById("mensagem-relatorio").textContent = texto;
  }

  /** Dispara o download de um arquivo gerado no navegador. */
  function baixar(nomeArquivo, conteudo, tipo) {
    const blob = new Blob([conteudo], { type: tipo });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = nomeArquivo;
    link.click();
    URL.revokeObjectURL(url);
  }

  function exportarJSON(resultado) {
    if (!resultado) return avisar("Faça uma análise antes de exportar.");
    // TODO (Parte 4): montar um objeto com os dados úteis (data, resumo por
    // severidade, achados - sem o array "linhas" dos arquivos) e usar:
    //   baixar("relatorio-codeguard.json", JSON.stringify(objeto, null, 2), "application/json");
    avisar("Exportação JSON em construção (Parte 4).");
  }

  function exportarHTML(resultado) {
    if (!resultado) return avisar("Faça uma análise antes de exportar.");
    // TODO (Parte 4): gerar uma página HTML com título, data, resumo e uma
    // tabela de achados. ATENÇÃO: escapar todo texto vindo do código
    // analisado (use a função escaparHTML abaixo) para não criar XSS no relatório.
    avisar("Exportação HTML em construção (Parte 4).");
  }

  function imprimir(resultado) {
    if (!resultado) return avisar("Faça uma análise antes de imprimir.");
    // TODO (Parte 4): criar regras @media print no style.css para imprimir
    // só o resumo e a lista de achados, e então chamar window.print().
    avisar("Impressão em construção (Parte 4).");
  }

  /** Converte < > & " ' em entidades HTML. Use em TODO texto do relatório. */
  function escaparHTML(texto) {
    return String(texto)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  return { exportarJSON, exportarHTML, imprimir, escaparHTML, baixar };
})();
