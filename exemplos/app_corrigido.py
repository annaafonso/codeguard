# Versão CORRIGIDA de app_vulneravel.py - o CodeGuard não deve apontar nada aqui.
import os
from flask import Flask, request
import sqlite3
import ast, json, subprocess, requests, yaml
from werkzeug.security import generate_password_hash

app = Flask(__name__)
SECRET_KEY = os.environ["SECRET_KEY"]
DB_PASSWORD = os.environ["DB_PASSWORD"]


@app.route("/usuario")
def buscar_usuario():
    login = request.args.get("login")
    conexao = sqlite3.connect("banco.db")
    cursor = conexao.cursor()
    cursor.execute("SELECT * FROM usuarios WHERE login = ?", (login,))
    return str(cursor.fetchall())


@app.route("/produto")
def buscar_produto():
    nome = request.args.get("nome")
    cursor = sqlite3.connect("banco.db").cursor()
    cursor.execute("SELECT * FROM produtos WHERE nome = ?", (nome,))
    return str(cursor.fetchall())


def exemplos_seguros(host, texto, conteudo, senha, url):
    subprocess.run(["ping", "-c", "1", host])
    ast.literal_eval(texto)
    json.loads(conteudo)
    yaml.safe_load(conteudo)
    generate_password_hash(senha)
    requests.get(url, timeout=5)


if __name__ == "__main__":
    app.run(host="127.0.0.1", debug=os.environ.get("FLASK_DEBUG") == "1")
