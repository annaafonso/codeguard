# CodeGuard

Ferramenta de apoio à **revisão de código orientada à segurança**, desenvolvida para o Projeto Integrador do módulo *Segurança Aplicada e Privacidade* (Trilha 2: Revisão de Código Seguro).

O CodeGuard faz **análise estática**: lê o código como texto e procura padrões inseguros por meio de regras simples (expressões regulares). Para cada achado, mostra a linha, a descrição do problema, a categoria OWASP Top 10 e uma recomendação de correção.

- Linguagens: Python, JavaScript (Node, React, React Native) e PHP.
- Funciona **inteiramente no navegador**: não há servidor, e o código analisado nunca sai da máquina do usuário.

## Como usar

1. Abra o arquivo `index.html` em um navegador (Chrome, Edge ou Firefox).
2. Na aba **Analisar**, envie arquivos ou cole um trecho de código.
3. Clique em **Analisar código** e veja os achados na aba **Resultados**.

Arquivos de demonstração estão em `exemplos/` (`*_vulneravel.*` e a versão `*_corrigido.*` de cada um).

## Estrutura

```
codeguard/
├── index.html            interface (abas)
├── css/style.css         visual
├── js/
│   ├── engine.js         motor de análise (independente da interface)
│   ├── regras/           catálogo de regras, um arquivo por linguagem
│   ├── relatorio.js      exportação de relatório
│   └── ui.js             liga a interface ao motor
├── exemplos/             códigos vulneráveis e corrigidos para demonstração
└── testes/testar.js      teste automático das regras (node testes/testar.js)
```

## Equipe

- Anna Luisa Antony Afonso – Base e integração
- Elaine de Castro Freire – Regras Python e PHP
- Raissa Clara Teixeira Brasil – Regras JavaScript / React Native
- Manuela Figueira Batista – Relatório, filtros e documentação
