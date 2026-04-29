<?php
session_start();
require_once 'db.php';
header('Content-Type: application/json');

if (empty($_SESSION['user_id'])) {
    echo json_encode(["error" => "Non connecté."]);
    exit;
}

$stmt = $pdo->prepare("
    SELECT r.*, c.brand, c.model, c.image_path, c.price_per_day
    FROM reservations r
    JOIN cars c ON r.car_id = c.id
    WHERE r.user_id = ?
    ORDER BY r.created_at DESC
");
$stmt->execute([$_SESSION['user_id']]);
$reservations = $stmt->fetchAll();

echo json_encode($reservations);
?>
