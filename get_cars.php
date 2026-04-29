<?php
require_once 'db.php';
header('Content-Type: application/json');

$stmt = $pdo->query("SELECT * FROM cars ORDER BY created_at DESC");
$cars = $stmt->fetchAll();
echo json_encode($cars);
?>
