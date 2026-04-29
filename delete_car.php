<?php
require_once 'admin_guard.php';
require_once 'db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(["error" => "Méthode non autorisée"]);
    exit;
}

$id = intval($_POST['id'] ?? 0);
if (!$id) {
    echo json_encode(["error" => "ID invalide."]);
    exit;
}

$stmt = $pdo->prepare("DELETE FROM cars WHERE id=?");
$stmt->execute([$id]);

echo json_encode(["success" => "Voiture supprimée."]);
?>
