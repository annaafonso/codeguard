# Versão CORRIGIDA de app_vulneravel.py - o CodeGuard não deve apontar nada aqui.
import os
from flask import Flask, request
import sqlite3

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


if __name__ == "__main__":
    app.run(debug=os.environ.get("FLASK_DEBUG") == "1")
