<?php
session_start();
require_once 'db.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(["error" => "Méthode non autorisée"]);
    exit;
}

$fullname = trim($_POST['fullname'] ?? '');
$email    = trim($_POST['email'] ?? '');
$username = trim($_POST['username'] ?? '');
$password = $_POST['password'] ?? '';
$confirm  = $_POST['confirm'] ?? '';

// Validation
if (!$fullname || !$email || !$username || !$password || !$confirm) {
    echo json_encode(["error" => "Tous les champs sont obligatoires."]);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(["error" => "Adresse email invalide."]);
    exit;
}

if (strlen($password) < 6) {
    echo json_encode(["error" => "Le mot de passe doit contenir au moins 6 caractères."]);
    exit;
}

if ($password !== $confirm) {
    echo json_encode(["error" => "Les mots de passe ne correspondent pas."]);
    exit;
}

// Check if email or username already exists
$stmt = $pdo->prepare("SELECT id FROM users WHERE email = ? OR username = ?");
$stmt->execute([$email, $username]);
if ($stmt->fetch()) {
    echo json_encode(["error" => "Email ou nom d'utilisateur déjà utilisé."]);
    exit;
}

// Insert user
$hashed = password_hash($password, PASSWORD_DEFAULT);
$stmt = $pdo->prepare("INSERT INTO users (fullname, email, username, password) VALUES (?, ?, ?, ?)");
$stmt->execute([$fullname, $email, $username, $hashed]);

echo json_encode(["success" => "Compte créé avec succès ! Vous pouvez maintenant vous connecter."]);
?>
