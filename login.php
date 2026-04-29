<?php
session_start();
require_once 'db.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(["error" => "Méthode non autorisée"]);
    exit;
}

$username = trim($_POST['username'] ?? '');
$password = $_POST['password'] ?? '';

if (!$username || !$password) {
    echo json_encode(["error" => "Veuillez remplir tous les champs."]);
    exit;
}

$stmt = $pdo->prepare("SELECT * FROM users WHERE username = ? OR email = ?");
$stmt->execute([$username, $username]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password'])) {
    echo json_encode(["error" => "Identifiants incorrects."]);
    exit;
}

$_SESSION['user_id']  = $user['id'];
$_SESSION['fullname'] = $user['fullname'];
$_SESSION['username'] = $user['username'];

// Admin detection: username starts with "!"
$isAdmin = str_starts_with($user['username'], '!');
$_SESSION['is_admin'] = $isAdmin;

echo json_encode([
    "success"  => "Connexion réussie.",
    "fullname" => $user['fullname'],
    "username" => $user['username'],
    "is_admin" => $isAdmin
]);
?>
