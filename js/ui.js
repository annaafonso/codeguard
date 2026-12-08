/* =====================================================================
 * CodeGuard - Interface                                     (PARTE 1)
 * ---------------------------------------------------------------------
 * Liga a tela ao motor (engine.js).
 *
 * REGRA DE OURO DESTE ARQUIVO: nunca usar innerHTML com conteúdo vindo
 * do usuário. Todo código analisado é exibido com textContent, senão a
 * própria ferramenta ficaria vulnerável a XSS.
 * ===================================================================== */

const estado = {
  arquivosPendentes: [], // [{nome, conteudo}] escolhidos na aba Analisar
  resultado: null,       // último resultado de CodeGuard.analisarArquivos
  selecionado: null,     // índice do achado aberto no painel de detalhes
};

// Atalhos
const $ = (id) => document.getElementById(id);
const NOME_SEVERIDADE = { ALTA: "Alta", MEDIA: "Média", BAIXA: "Baixa" };

/** Cria um elemento com classe e texto (sempre via textContent). */
function el(tag, classe, texto) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

/* ----------------------------- Abas ------------------------------- */
function abrirAba(nome) {
  document.querySelectorAll(".aba").forEach((b) => b.classList.toggle("ativa", b.dataset.aba === nome));
  document.querySelectorAll(".painel").forEach((p) => p.classList.toggle("ativo", p.id === `aba-${nome}`));
}
document.querySelectorAll(".aba").forEach((botao) =>
  botao.addEventListener("click", () => abrirAba(botao.dataset.aba))
);

/* ------------------------ Aba Analisar ---------------------------- */
function preencherSeletorLinguagem() {
  Object.entries(CodeGuard.LINGUAGENS).forEach(([valor, nome]) => {
    const opcao = el("option", null, nome);
    opcao.value = valor;
    $("seletor-linguagem").appendChild(opcao);
  });
}

function lerArquivos(listaArquivos) {
  const leituras = Array.from(listaArquivos).map(
    (arquivo) =>
      new Promise((resolve) => {
        const leitor = new FileReader();
        leitor.onload = () => resolve({ nome: arquivo.name, conteudo: leitor.result });
        leitor.onerror = () => resolve(null);
        leitor.readAsText(arquivo);
      })
  );
  Promise.all(leituras).then((lidos) => {
    lidos.filter(Boolean).forEach((arq) => {
      // substitui se já houver um arquivo com o mesmo nome
      estado.arquivosPendentes = estado.arquivosPendentes.filter((a) => a.nome !== arq.nome);
      estado.arquivosPendentes.push(arq);
    });
    desenharListaArquivos();
  });
}

function desenharListaArquivos() {
  const lista = $("lista-arquivos");
  lista.replaceChildren();
  estado.arquivosPendentes.forEach((arq, i) => {
    const item = el("li");
    const linguagem = CodeGuard.detectarLinguagemPorNome(arq.nome);
    item.appendChild(el("span", "nome-arquivo", arq.nome));
    item.appendChild(
      el("span", linguagem ? "etiqueta" : "etiqueta alerta", linguagem ? CodeGuard.LINGUAGENS[linguagem] : "não suportado")
    );
    const remover = el("button", "botao-remover", "×");
    remover.title = "Remover";
    remover.addEventListener("click", () => {
      estado.arquivosPendentes.splice(i, 1);
      desenharListaArquivos();
    });
    item.appendChild(remover);
    lista.appendChild(item);
  });
}

$("entrada-arquivos").addEventListener("change", (e) => {
  lerArquivos(e.target.files);
  e.target.value = ""; // permite escolher o mesmo arquivo de novo
});

const zona = $("zona-upload");
["dragenter", "dragover"].forEach((ev) =>
  zona.addEventListener(ev, (e) => { e.preventDefault(); zona.classList.add("arrastando"); })
);
["dragleave", "drop"].forEach((ev) =>
  zona.addEventListener(ev, (e) => { e.preventDefault(); zona.classList.remove("arrastando"); })
);
zona.addEventListener("drop", (e) => lerArquivos(e.dataTransfer.files));

$("botao-exemplo").addEventListener("click", () => {
  $("entrada-codigo").value = EXEMPLO_EMBUTIDO;
  $("seletor-linguagem").value = "python";
});

$("botao-limpar").addEventListener("click", () => {
  estado.arquivosPendentes = [];
  $("entrada-codigo").value = "";
  $("seletor-linguagem").value = "auto";
  $("mensagem-analisar").textContent = "";
  desenharListaArquivos();
});

$("botao-analisar").addEventListener("click", () => {
  const entradas = [...estado.arquivosPendentes];
  const trecho = $("entrada-codigo").value;
  if (trecho.trim()) {
    const escolhida = $("seletor-linguagem").value;
    entradas.push({
      nome: "trecho colado",
      conteudo: trecho,
      linguagem: escolhida === "auto" ? CodeGuard.detectarLinguagemPorConteudo(trecho) : escolhida,
    });
  }
  if (!entradas.length) {
    $("mensagem-analisar").textContent = "Envie um arquivo ou cole um trecho de código antes de analisar.";
    return;
  }

  estado.resultado = CodeGuard.analisarArquivos(entradas);
  estado.selecionado = null;
  prepararFiltros();

  const { achados, ignorados } = estado.resultado;
  let msg = `${achados.length} achado(s) em ${estado.resultado.arquivos.length} arquivo(s).`;
  if (ignorados.length) msg += ` Ignorados (linguagem não suportada): ${ignorados.join(", ")}.`;
  $("mensagem-analisar").textContent = msg;

  desenharResultados();
  abrirAba("resultados");
});

/* ----------------------- Aba Resultados --------------------------- */

/* ---------- Filtros (PARTE 4) ---------- */

// Valor escolhido em cada filtro ("" quer dizer "todos")
const filtros = { severidade: "", linguagem: "", arquivo: "" };

/** Cria um seletor de filtro com rótulo. opcoes = [[valor, texto], ...] */
function criarFiltro(chave, rotulo, opcoes) {
  const caixa = el("label", "filtro");
  caixa.appendChild(el("span", null, rotulo));
  const seletor = el("select");
  [["", "Todos"], ...opcoes].forEach(([valor, texto]) => {
    const opcao = el("option", null, texto); // textContent: nome de arquivo não vira HTML
    opcao.value = valor;
    seletor.appendChild(opcao);
  });
  seletor.addEventListener("change", () => {
    filtros[chave] = seletor.value;
    desenharListaAchados();
  });
  caixa.appendChild(seletor);
  return caixa;
}

/** Monta os filtros de acordo com o resultado da última análise. */
function prepararFiltros() {
  const area = $("filtros");
  area.replaceChildren();
  filtros.severidade = filtros.linguagem = filtros.arquivo = "";

  const r = estado.resultado;
  if (!r || !r.achados.length) return; // sem achados, não há o que filtrar

  const severidades = CodeGuard.SEVERIDADES.map((s) => [s, NOME_SEVERIDADE[s]]);
  const linguagens = [...new Set(r.arquivos.map((f) => f.linguagem))].map((l) => [l, CodeGuard.LINGUAGENS[l]]);
  const arquivos = r.arquivos.map((f) => [f.nome, f.nome]);

  area.appendChild(criarFiltro("severidade", "Severidade", severidades));
  area.appendChild(criarFiltro("linguagem", "Linguagem", linguagens));
  area.appendChild(criarFiltro("arquivo", "Arquivo", arquivos));
}

/** Devolve os achados que passam nos filtros escolhidos. */
function achadosVisiveis() {
  if (!estado.resultado) return [];
  return estado.resultado.achados.filter(
    (a) =>
      (!filtros.severidade || a.severidade === filtros.severidade) &&
      (!filtros.linguagem || a.linguagem === filtros.linguagem) &&
      (!filtros.arquivo || a.arquivo === filtros.arquivo)
  );
}

function desenharResultados() {
  const r = estado.resultado;
  $("sem-resultados").hidden = !!r;
  $("area-resultados").hidden = !r;
  if (!r) return;

  const contador = $("contador-achados");
  contador.hidden = false;
  contador.textContent = r.achados.length;

  desenharResumo();
  desenharListaAchados();
  desenharDetalhe();
}

function desenharResumo() {
  const resumo = $("resumo");
  resumo.replaceChildren();
  const r = estado.resultado;
  const cartao = (classe, numero, rotulo) => {
    const c = el("div", `cartao-resumo ${classe}`);
    c.appendChild(el("strong", null, String(numero)));
    c.appendChild(el("span", null, rotulo));
    return c;
  };
  resumo.appendChild(cartao("total", r.achados.length, "achados"));
  CodeGuard.SEVERIDADES.forEach((sev) => {
    const n = r.achados.filter((a) => a.severidade === sev).length;
    resumo.appendChild(cartao(sev.toLowerCase(), n, `severidade ${NOME_SEVERIDADE[sev].toLowerCase()}`));
  });
  resumo.appendChild(cartao("arquivos", r.arquivos.length, "arquivo(s) analisado(s)"));
}

function desenharListaAchados() {
  const lista = $("lista-achados");
  lista.replaceChildren();
  const achados = achadosVisiveis();

  if (!achados.length) {
    const texto = estado.resultado && estado.resultado.achados.length
      ? "Nenhum achado com os filtros escolhidos."
      : "Nenhum padrão inseguro encontrado pelas regras ativas. 🎉";
    lista.appendChild(el("li", "vazio", texto));
    return;
  }

  achados.forEach((a) => {
    const indice = estado.resultado.achados.indexOf(a);
    const item = el("li", `achado ${indice === estado.selecionado ? "selecionado" : ""}`);
    const cabecalho = el("div", "achado-topo");
    cabecalho.appendChild(el("span", `selo ${a.severidade.toLowerCase()}`, NOME_SEVERIDADE[a.severidade]));
    cabecalho.appendChild(el("strong", null, a.nome));
    item.appendChild(cabecalho);
    item.appendChild(el("div", "achado-local", `${a.arquivo} · linha ${a.linha} · ${a.regraId}`));
    item.appendChild(el("code", "achado-trecho", a.trecho));
    item.addEventListener("click", () => {
      estado.selecionado = indice;
      desenharListaAchados();
      desenharDetalhe();
    });
    lista.appendChild(item);
  });
}

function desenharDetalhe() {
  const painel = $("detalhe-achado");
  painel.replaceChildren();
  const a = estado.selecionado !== null ? estado.resultado.achados[estado.selecionado] : null;
  if (!a) {
    painel.appendChild(el("p", "vazio", "Clique em um achado para ver os detalhes."));
    return;
  }

  const topo = el("div", "achado-topo");
  topo.appendChild(el("span", `selo ${a.severidade.toLowerCase()}`, NOME_SEVERIDADE[a.severidade]));
  topo.appendChild(el("h3", null, a.nome));
  painel.appendChild(topo);
  painel.appendChild(el("p", "achado-local", `${a.arquivo} · linha ${a.linha} · ${a.regraId} · ${a.owasp}`));

  // Trecho do código com 3 linhas antes e depois, destacando a linha do achado
  const arquivo = estado.resultado.arquivos.find((f) => f.nome === a.arquivo);
  const bloco = el("pre", "codigo");
  const inicio = Math.max(1, a.linha - 3);
  const fim = Math.min(arquivo.linhas.length, a.linha + 3);
  for (let n = inicio; n <= fim; n++) {
    const linha = el("span", n === a.linha ? "linha destaque" : "linha");
    linha.appendChild(el("span", "numero", String(n)));
    linha.appendChild(el("span", "conteudo", arquivo.linhas[n - 1]));
    bloco.appendChild(linha);
  }
  painel.appendChild(bloco);

  painel.appendChild(el("h4", null, "Qual é o problema"));
  painel.appendChild(el("p", null, a.descricao));
  painel.appendChild(el("h4", null, "Como corrigir"));
  painel.appendChild(el("p", null, a.recomendacao));
  if (a.exemploCorrecao) {
    painel.appendChild(el("h4", null, "Exemplo de código corrigido"));
    painel.appendChild(el("pre", "codigo corrigido", a.exemploCorrecao));
  }
}

/* -------------------------- Aba Regras ---------------------------- */
function desenharRegras() {
  const corpo = $("corpo-regras");
  corpo.replaceChildren();
  CodeGuard.listarRegras().forEach((regra) => {
    const tr = el("tr");
    const tdAtiva = el("td");
    const caixa = el("input");
    caixa.type = "checkbox";
    caixa.checked = regra.ativa;
    caixa.title = "Ativar/desativar regra";
    caixa.addEventListener("change", () => CodeGuard.definirRegraAtiva(regra.id, caixa.checked));
    tdAtiva.appendChild(caixa);
    tr.appendChild(tdAtiva);
    tr.appendChild(el("td", "mono", regra.id));
    const tdNome = el("td");
    tdNome.appendChild(el("strong", null, regra.nome));
    tdNome.appendChild(el("div", "ajuda", regra.descricao));
    tr.appendChild(tdNome);
    const linguagens = regra.linguagens.includes("*")
      ? "Todas"
      : regra.linguagens.map((l) => CodeGuard.LINGUAGENS[l] || l).join(", ");
    tr.appendChild(el("td", null, linguagens));
    const tdSev = el("td");
    tdSev.appendChild(el("span", `selo ${regra.severidade.toLowerCase()}`, NOME_SEVERIDADE[regra.severidade]));
    tr.appendChild(tdSev);
    tr.appendChild(el("td", null, regra.owasp));
    corpo.appendChild(tr);
  });
}

/* ------------------------- Aba Relatório -------------------------- */
$("botao-json").addEventListener("click", () => Relatorio.exportarJSON(estado.resultado));
$("botao-html").addEventListener("click", () => Relatorio.exportarHTML(estado.resultado));
$("botao-imprimir").addEventListener("click", () => Relatorio.imprimir(estado.resultado));

/* ---------------------- Exemplo embutido -------------------------- */
const EXEMPLO_EMBUTIDO = `from flask import Flask, request
import sqlite3

app = Flask(__name__)
SECRET_KEY = "minha-chave-super-secreta"

@app.route("/usuario")
def buscar_usuario():
    login = request.args.get("login")
    conexao = sqlite3.connect("banco.db")
    cursor = conexao.cursor()
    cursor.execute("SELECT * FROM usuarios WHERE login = '" + login + "'")
    return str(cursor.fetchall())

if __name__ == "__main__":
    app.run(debug=True)
`;

/* --------------------------- Início ------------------------------- */
preencherSeletorLinguagem();
desenharRegras();
desenharResultados();
