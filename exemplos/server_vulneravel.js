// ARQUIVO PROPOSITALMENTE INSEGURO - servidor Node/Express para demonstrar o CodeGuard.
const express = require("express");
const cors = require("cors");
const { exec } = require("child_process");
const db = require("./db");

const app = express();
app.use(cors());

app.get("/usuarios/:id", async (req, res) => {
  const resultado = await db.query(`SELECT * FROM usuarios WHERE id = ${req.params.id}`);
  res.json(resultado.rows);
});

app.get("/ping", (req, res) => {
  exec("ping -c 1 " + req.query.host, (erro, saida) => res.send(saida));
});

app.post("/login", (req, res) => {
  const { email, senha } = req.body;
  console.log("Tentativa de login:", email, senha);
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.sendStatus(200);
});

app.listen(3000);
