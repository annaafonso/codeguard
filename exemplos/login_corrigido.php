<?php
// Versão CORRIGIDA de login_vulneravel.php - o CodeGuard não deve apontar nada aqui.
$senha_banco = getenv("DB_PASSWORD");
$pdo = new PDO("mysql:host=localhost;dbname=loja", "root", $senha_banco);

$stmt = $pdo->prepare("SELECT * FROM usuarios WHERE login = ?");
$stmt->execute([$_POST["login"]]);

echo "Bem-vindo, " . htmlspecialchars($_GET["nome"], ENT_QUOTES, "UTF-8");
?>
