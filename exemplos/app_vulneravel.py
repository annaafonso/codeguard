# ARQUIVO PROPOSITALMENTE INSEGURO - usado só para demonstrar o CodeGuard.
# As credenciais abaixo são falsas.
from flask import Flask, request
import sqlite3

app = Flask(__name__)
SECRET_KEY = "minha-chave-super-secreta"
DB_PASSWORD = "admin123"


@app.route("/usuario")
def buscar_usuario():
    login = request.args.get("login")
    conexao = sqlite3.connect("banco.db")
    cursor = conexao.cursor()
    cursor.execute("SELECT * FROM usuarios WHERE login = '" + login + "'")
    return str(cursor.fetchall())


@app.route("/produto")
def buscar_produto():
    nome = request.args.get("nome")
    cursor = sqlite3.connect("banco.db").cursor()
    cursor.execute(f"SELECT * FROM produtos WHERE nome = '{nome}'")
    return str(cursor.fetchall())


if __name__ == "__main__":
    app.run(debug=True)
