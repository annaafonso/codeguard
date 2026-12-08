// Versão CORRIGIDA de server_vulneravel.js - o CodeGuard não deve apontar nada aqui.
const express = require("express");
const cors = require("cors");
const { execFile } = require("child_process");
const db = require("./db");

const app = express();
app.use(cors({ origin: "https://meusite.com.br" }));

app.get("/usuarios/:id", async (req, res) => {
  const resultado = await db.query("SELECT * FROM usuarios WHERE id = $1", [req.params.id]);
  res.json(resultado.rows);
});

app.get("/ping", (req, res) => {
  const host = req.query.host;
  if (!/^[a-zA-Z0-9.-]+$/.test(host)) return res.status(400).send("Host inválido");
  execFile("ping", ["-c", "1", host], (erro, saida) => res.send(saida));
});

app.post("/login", (req, res) => {
  const { email } = req.body;
  console.log("Tentativa de login:", email);
  res.sendStatus(200);
});

app.listen(3000);
