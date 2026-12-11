# CodeGuard: divisão de tarefas

## Situação atual

A **Parte 1 (base)** está pronta e funcionando:

- motor de análise (`js/engine.js`);
- interface com as 5 abas (`index.html`, `css/style.css`, `js/ui.js`);
- análise de arquivos enviados ou de trecho colado, resumo por severidade, lista de achados e painel de detalhes com a linha destacada;
- aba Regras com o catálogo e a opção de ligar/desligar cada regra;
- 8 regras de exemplo (2 gerais, 2 de Python, 2 de PHP, 2 de JavaScript);
- arquivos de exemplo vulneráveis e corrigidos em `exemplos/`;
- teste automático em `testes/testar.js`.

Para ver funcionando: abra o `index.html` no navegador (duplo clique), clique em **Carregar exemplo** e depois em **Analisar código**. Também dá para arrastar os arquivos da pasta `exemplos/`.

## Regra de convivência

**Cada pessoa mexe só nos arquivos da sua parte.** Assim ninguém apaga o trabalho de ninguém. Se precisar mudar algo em outro arquivo, avise no grupo primeiro.

| Parte | Responsável | Arquivos |
|---|---|---|
| 1. Base e integração | Anna Luisa Antony Afonso | `engine.js`, `ui.js`, `index.html`, `style.css`, `README.md` |
| 2. Regras Python e PHP | Elaine de Castro Freire | `js/regras/python.js`, `js/regras/php.js`, exemplos `.py` e `.php` |
| 3. Regras JavaScript | Raissa Clara Teixeira Brasil | `js/regras/javascript.js`, exemplos `.js` / `.jsx` |
| 4. Relatório, filtros e Sobre | Manuela Figueira Batista | `js/relatorio.js`, seção "Impressão" do `style.css`, aba Sobre no `index.html`, função `achadosVisiveis()` no `ui.js` |

---

## Parte 1: Base e integração (Anna Luisa Antony Afonso)

O código-base já está feito. Daqui em diante:

1. Criar o repositório do grupo (GitHub) e subir esta pasta.
2. Receber as partes de cada integrante e testar tudo junto (abrir o `index.html` e rodar `node testes/testar.js`).
3. Corrigir problemas de integração.
4. Finalizar o `README.md` e montar o roteiro da demonstração (ver o final deste arquivo).

---

## Partes 2 e 3: como escrever uma regra

Toda regra segue este modelo. Copie, cole no seu arquivo e preencha:

```javascript
{
  id: "PY-003",                       // PY-, PHP- ou JS- + número sequencial
  nome: "Execução de comando do sistema",
  linguagens: ["python"],             // "python", "php" ou "javascript"
  padrao: /os\.system\(|subprocess\.\w+\(.*shell\s*=\s*True/,
  severidade: "ALTA",                 // "ALTA", "MEDIA" ou "BAIXA" (sem acento)
  owasp: "A03:2021 - Injeção",
  descricao: "Explique o problema em 1 ou 2 frases, para quem não é especialista.",
  recomendacao: "Diga o que fazer para corrigir.",
  exemploCorrecao: 'subprocess.run(["ls", pasta])   # sem shell=True',
},
```

### Passo a passo para cada regra

1. Escreva no arquivo `exemplos/..._vulneravel.*` uma linha de código com o problema.
2. Escreva no arquivo `exemplos/..._corrigido.*` a versão segura da mesma linha.
3. Monte a expressão regular. Teste em **https://regex101.com** com a opção **ECMAScript (JavaScript)** selecionada: cole as duas linhas e confira que só a vulnerável fica marcada.
4. Adicione a regra ao seu arquivo de regras.
5. Teste no navegador: abra o `index.html` (ou recarregue com F5), arraste os dois arquivos de exemplo e analise. A regra deve aparecer **só no vulnerável**. Ela também deve aparecer na aba **Regras**.
6. Se tiver Node.js instalado, rode `node testes/testar.js` na pasta do projeto. Tudo precisa dar `OK`.

### Cuidados

- A regex analisa **uma linha por vez**. Não tente pegar algo que ocupa várias linhas.
- Pense no **falso positivo**: a versão corrigida não pode disparar a regra. Exemplo real que aconteceu na base: `echo htmlspecialchars($_GET["nome"])` estava sendo apontado como XSS, e foi preciso ajustar a regex para ignorar quando há `htmlspecialchars`.
- Se a página ficar em branco ou a regra não aparecer, aperte **F12** e veja a aba **Console**: o motor avisa se faltar algum campo na regra ou se houver vírgula/chave faltando.
- Anote no grupo quais regras deram mais trabalho e por quê. Isso vira material para a apresentação (limitações da análise por regex).

### Categorias OWASP Top 10 (2021)

Confirmem com o professor se ele usa a versão 2021 ou a 2025 e padronizem.

| Código | Categoria |
|---|---|
| A01:2021 | Quebra de Controle de Acesso |
| A02:2021 | Falhas Criptográficas |
| A03:2021 | Injeção (inclui XSS) |
| A04:2021 | Design Inseguro |
| A05:2021 | Configuração de Segurança Incorreta |
| A06:2021 | Componentes Vulneráveis e Desatualizados |
| A07:2021 | Falhas de Identificação e Autenticação |
| A08:2021 | Falhas de Integridade de Software e Dados |
| A09:2021 | Falhas de Log e Monitoramento |
| A10:2021 | Falsificação de Requisição do Lado do Servidor (SSRF) |

---

## Parte 2: Regras Python e PHP (Elaine de Castro Freire)

**Arquivos:** `js/regras/python.js`, `js/regras/php.js`, `exemplos/app_vulneravel.py`, `exemplos/app_corrigido.py`, `exemplos/login_vulneravel.php`, `exemplos/login_corrigido.php` (pode criar outros exemplos com `_vulneravel` / `_corrigido` no nome).

**Meta:** Python com pelo menos 6 regras (já tem 2) e PHP com pelo menos 5 (já tem 2).

Sugestões para Python:
- `os.system(` ou `subprocess...(shell=True)`: execução de comando (A03)
- `eval(` / `exec(`: execução de código (A03)
- `pickle.loads(`: desserialização insegura (A08)
- `yaml.load(` sem `SafeLoader`: desserialização insegura (A08)
- `hashlib.md5(` / `hashlib.sha1(`: hash fraco para senha (A02)
- `requests.get(..., verify=False)`: certificado TLS não verificado (A02)
- `host="0.0.0.0"`: serviço exposto em todas as interfaces (A05, ligação com Segurança de Redes)

Sugestões para PHP:
- `md5(` / `sha1(` com senha: hash fraco (A02); o correto é `password_hash`
- `include` / `require` com `$_GET`: inclusão de arquivo (A03)
- `exec(`, `system(`, `shell_exec(`, `passthru(`: execução de comando (A03)
- `unserialize($_...`: desserialização insegura (A08)
- `if ($senha == $_POST[...])`: comparação de senha em texto puro (A07)

---

## Parte 3: Regras JavaScript / Node / React / React Native (Raissa Clara Teixeira Brasil)

**Arquivos:** `js/regras/javascript.js`, `exemplos/comentarios_vulneravel.js`, `exemplos/comentarios_corrigido.js` (pode criar outros, por exemplo `server_vulneravel.js`, `app_mobile_vulneravel.jsx` e os respectivos `_corrigido`).

**Meta:** pelo menos 8 regras (já tem 2).

Sugestões para web e Node:
- `document.write(`: XSS (A03)
- `dangerouslySetInnerHTML`: XSS no React (A03)
- `child_process` com `exec(`: execução de comando (A03)
- `.query(` com template string `` `...${...}` `` ou `+`: SQL Injection no Node (A03)
- `origin: "*"` ou `Access-Control-Allow-Origin", "*"`: CORS aberto (A05)
- `localStorage.setItem("token"`: token exposto a XSS (A02/A07)

Sugestões para React Native (ligação com Segurança de Aplicações **Móveis**):
- `AsyncStorage.setItem(` com token/senha: armazenamento sem criptografia (A02)
- `fetch("http://`: comunicação sem TLS (A02)
- `originWhitelist={["*"]}` em WebView: WebView aceita qualquer origem (A05)
- `console.log(` com senha/token: dado sensível em log (A09)

---

## Parte 4: Relatório, filtros e aba Sobre (Manuela Figueira Batista)

**Arquivos:** `js/relatorio.js`, final do `css/style.css` (seção "Impressão"), aba Sobre no `index.html`, e a função `achadosVisiveis()` no `js/ui.js`.

Os pontos a completar estão marcados com `TODO (Parte 4)` e `PARTE 4` nos arquivos.

1. **Exportar JSON** (`exportarJSON`): montar um objeto com data, resumo (quantos achados por severidade) e a lista de achados, e baixar com a função `baixar(...)`, que já existe.
2. **Exportar HTML** (`exportarHTML`): gerar uma página com título, data, resumo e uma tabela de achados (arquivo, linha, regra, severidade, OWASP, trecho, recomendação). **Importante:** passar todo texto vindo do código analisado pela função `escaparHTML(...)`, que já existe; senão o relatório fica vulnerável a XSS.
3. **Imprimir / PDF** (`imprimir`): criar regras `@media print` no `style.css` que escondam topo, abas e botões e mostrem só o resumo e os achados; depois chamar `window.print()`.
4. **Filtros na aba Resultados:** dentro da `<div id="filtros">`, criar seletores de severidade, linguagem e arquivo. Na função `achadosVisiveis()` do `ui.js`, devolver só os achados que passam nos filtros. Ao mudar um filtro, chamar `desenharListaAchados()`.
   - Regra de segurança do projeto: criar os elementos com `document.createElement` e `textContent`, **nunca** com `innerHTML`.
5. **Aba Sobre:** completar o texto com o objetivo da ferramenta, as linguagens suportadas, como funcionam as regras, a diferença entre análise estática e dinâmica, as limitações (falsos positivos e negativos, análise linha a linha, sem entender o fluxo do código) e as ideias de evolução futura (análise por AST, integração com GitHub, uso em pipeline de CI).

---

## Roteiro sugerido para a demonstração

1. Mostrar a aba **Regras** e explicar como uma regra é feita.
2. Enviar os arquivos `_vulneravel` e mostrar os achados, abrindo o detalhe de alguns.
3. Mostrar o código **corrigido** sendo analisado sem achados.
4. Exportar o relatório.
5. Mostrar que a própria ferramenta usa `textContent` (nunca `innerHTML`) para não ser vulnerável a XSS ao exibir código de terceiros.
6. Comentar as limitações e a evolução futura.
