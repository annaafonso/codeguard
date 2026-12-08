/* =====================================================================
 * Teste automático das regras (opcional, precisa do Node.js instalado)
 *   Como rodar, na pasta do projeto:   node testes/testar.js
 *
 * Para cada arquivo em exemplos/:
 *   *_vulneravel.*  -> PRECISA ter achados
 *   *_corrigido.*   -> NÃO pode ter achados
 * ===================================================================== */
const fs = require("fs");
const path = require("path");

global.CodeGuard = require("../js/engine.js");
fs.readdirSync(path.join(__dirname, "../js/regras")).forEach((f) =>
  require(path.join(__dirname, "../js/regras", f))
);

const pasta = path.join(__dirname, "../exemplos");
let falhas = 0;
console.log(`Regras carregadas: ${CodeGuard.listarRegras().length}\n`);

fs.readdirSync(pasta).sort().forEach((nome) => {
  const linguagem = CodeGuard.detectarLinguagemPorNome(nome);
  if (!linguagem) return;
  const achados = CodeGuard.analisar(fs.readFileSync(path.join(pasta, nome), "utf8"), linguagem, nome);
  const esperaAchados = nome.includes("vulneravel");
  const ok = esperaAchados ? achados.length > 0 : achados.length === 0;
  if (!ok) falhas++;
  console.log(`${ok ? "OK   " : "FALHA"} ${nome} -> ${achados.length} achado(s)`);
  achados.forEach((a) => console.log(`        linha ${a.linha}: [${a.regraId}] ${a.nome}`));
});

console.log(falhas ? `\n${falhas} problema(s) encontrado(s).` : "\nTudo certo!");
process.exit(falhas ? 1 : 0);
