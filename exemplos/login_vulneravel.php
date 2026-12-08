<?php
// ARQUIVO PROPOSITALMENTE INSEGURO - usado só para demonstrar o CodeGuard.
$senha_banco = "root1234";
$conexao = mysqli_connect("localhost", "root", $senha_banco, "loja");

$login = $_POST["login"];
$resultado = mysqli_query($conexao, "SELECT * FROM usuarios WHERE login = '" . $_POST["login"] . "'");

echo "Bem-vindo, " . $_GET["nome"];
?>
