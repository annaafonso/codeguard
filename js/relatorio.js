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

  /** Conta os achados por severidade: { total, ALTA, MEDIA, BAIXA }. */
  function montarResumo(resultado) {
    const resumo = { total: resultado.achados.length };
    CodeGuard.SEVERIDADES.forEach((sev) => {
      resumo[sev] = resultado.achados.filter((a) => a.severidade === sev).length;
    });
    return resumo;
  }

  /** Data no formato brasileiro, por exemplo "08/12/2026 13:30". */
  function dataLegivel(iso) {
    return new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
  }

  /** Parte da data usada no nome do arquivo baixado: "2026-12-08". */
  function dataParaNome(iso) {
    return iso.slice(0, 10);
  }

  function exportarJSON(resultado) {
    if (!resultado) return avisar("Faça uma análise antes de exportar.");

    const relatorio = {
      ferramenta: "CodeGuard",
      data: resultado.data,
      // Só nome, linguagem e tamanho: o código inteiro não vai para o relatório
      arquivosAnalisados: resultado.arquivos.map((f) => ({
        nome: f.nome,
        linguagem: f.linguagem,
        totalLinhas: f.linhas.length,
      })),
      arquivosIgnorados: resultado.ignorados,
      resumo: montarResumo(resultado),
      achados: resultado.achados,
    };

    baixar(
      `relatorio-codeguard-${dataParaNome(resultado.data)}.json`,
      JSON.stringify(relatorio, null, 2),
      "application/json"
    );
    avisar("Relatório JSON gerado.");
  }

  function exportarHTML(resultado) {
    if (!resultado) return avisar("Faça uma análise antes de exportar.");

    const resumo = montarResumo(resultado);
    const e = escaparHTML; // atalho: TODO texto vindo da análise passa por aqui

    const cartoes = [
      `<div class="cartao"><strong>${resumo.total}</strong>achados</div>`,
      `<div class="cartao alta"><strong>${resumo.ALTA}</strong>severidade alta</div>`,
      `<div class="cartao media"><strong>${resumo.MEDIA}</strong>severidade média</div>`,
      `<div class="cartao baixa"><strong>${resumo.BAIXA}</strong>severidade baixa</div>`,
    ].join("");

    const listaArquivos = resultado.arquivos
      .map((f) => `<li>${e(f.nome)} (${e(CodeGuard.LINGUAGENS[f.linguagem])}, ${f.linhas.length} linhas)</li>`)
      .join("");

    const ignorados = resultado.ignorados.length
      ? `<p>Arquivos ignorados (linguagem não suportada): ${e(resultado.ignorados.join(", "))}</p>`
      : "";

    const NOME_SEV = { ALTA: "Alta", MEDIA: "Média", BAIXA: "Baixa" };
    const linhasTabela = resultado.achados
      .map(
        (a) => `
        <tr>
          <td>${e(a.arquivo)}</td>
          <td>${a.linha}</td>
          <td><strong>${e(a.regraId)}</strong><br>${e(a.nome)}</td>
          <td><span class="selo ${a.severidade.toLowerCase()}">${NOME_SEV[a.severidade]}</span></td>
          <td>${e(a.owasp)}</td>
          <td><code>${e(a.trecho)}</code></td>
          <td>${e(a.recomendacao)}</td>
        </tr>`
      )
      .join("");

    const tabela = resultado.achados.length
      ? `<table>
          <thead><tr><th>Arquivo</th><th>Linha</th><th>Regra</th><th>Severidade</th><th>OWASP</th><th>Trecho</th><th>Recomendação</th></tr></thead>
          <tbody>${linhasTabela}</tbody>
        </table>`
      : "<p>Nenhum padrão inseguro encontrado pelas regras ativas.</p>";

    const pagina = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<title>Relatório CodeGuard</title>
<style>
  body { font-family: "Segoe UI", Arial, sans-serif; color: #1f2933; margin: 32px; }
  h1 { color: #1f4e79; margin-bottom: 0; }
  .data { color: #616e7c; margin-top: 4px; }
  .resumo { display: flex; gap: 12px; flex-wrap: wrap; margin: 20px 0; }
  .cartao { border: 1px solid #dde3ea; border-left: 5px solid #1f4e79; border-radius: 8px; padding: 10px 16px; min-width: 130px; color: #616e7c; }
  .cartao strong { display: block; font-size: 1.6rem; color: #1f2933; }
  .cartao.alta { border-left-color: #c62828; }
  .cartao.media { border-left-color: #b26a00; }
  .cartao.baixa { border-left-color: #1565c0; }
  table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
  th, td { border: 1px solid #dde3ea; padding: 8px; text-align: left; vertical-align: top; }
  th { background: #e8f0f8; }
  code { font-family: Consolas, "Courier New", monospace; white-space: pre-wrap; word-break: break-all; }
  .selo { padding: 2px 8px; border-radius: 10px; font-weight: bold; font-size: 0.75rem; }
  .selo.alta { background: #fdecea; color: #c62828; }
  .selo.media { background: #fff4e0; color: #b26a00; }
  .selo.baixa { background: #e7f0fb; color: #1565c0; }
  .rodape { color: #616e7c; font-size: 0.8rem; margin-top: 24px; }
</style>
</head>
<body>
  <h1>Relatório CodeGuard</h1>
  <p class="data">Análise feita em ${e(dataLegivel(resultado.data))}</p>

  <h2>Resumo</h2>
  <div class="resumo">${cartoes}</div>

  <h2>Arquivos analisados</h2>
  <ul>${listaArquivos}</ul>
  ${ignorados}

  <h2>Achados</h2>
  ${tabela}

  <p class="rodape">Gerado pelo CodeGuard (análise estática por regras). O relatório indica pontos a revisar: pode haver falsos positivos e problemas que as regras não detectam.</p>
</body>
</html>`;

    baixar(`relatorio-codeguard-${dataParaNome(resultado.data)}.html`, pagina, "text/html");
    avisar("Relatório HTML gerado.");
  }

  function imprimir(resultado) {
    if (!resultado) return avisar("Faça uma análise antes de imprimir.");
    avisar("");
    // As regras @media print do style.css escondem topo, abas e botões
    // e deixam visíveis só o resumo e a lista de achados.
    window.print();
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
