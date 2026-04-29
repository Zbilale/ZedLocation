<?php
session_start();
require_once 'db.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(["error" => "Méthode non autorisée"]);
    exit;
}

if (empty($_SESSION['user_id'])) {
    echo json_encode(["error" => "Vous devez être connecté pour réserver."]);
    exit;
}

$user_id         = $_SESSION['user_id'];
$car_id          = intval($_POST['car_id'] ?? 0);
$pickup_date     = trim($_POST['pickup_date'] ?? '');
$return_date     = trim($_POST['return_date'] ?? '');
$pickup_location = trim($_POST['pickup_location'] ?? '');
$notes           = trim($_POST['notes'] ?? '');

if (!$car_id || !$pickup_date || !$return_date || !$pickup_location) {
    echo json_encode(["error" => "Tous les champs obligatoires doivent être remplis."]);
    exit;
}

// Calculate days
$d1 = new DateTime($pickup_date);
$d2 = new DateTime($return_date);
if ($d2 <= $d1) {
    echo json_encode(["error" => "La date de retour doit être après la date de départ."]);
    exit;
}
$days = $d2->diff($d1)->days;

// Get car price
$stmt = $pdo->prepare("SELECT * FROM cars WHERE id = ? AND available = 1");
$stmt->execute([$car_id]);
$car = $stmt->fetch();

if (!$car) {
    echo json_encode(["error" => "Cette voiture n'est pas disponible."]);
    exit;
}

$total_price = $car['price_per_day'] * $days;

// Insert reservation — status is confirmed immediately
$stmt = $pdo->prepare("
    INSERT INTO reservations 
    (user_id, car_id, days, total_price, pickup_date, return_date, pickup_location, notes, status) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'confirmed')
");
$stmt->execute([
    $user_id,
    $car_id,
    $days,
    $total_price,
    $pickup_date,
    $return_date,
    $pickup_location,
    $notes
]);

// Mark car as rented
$pdo->prepare("UPDATE cars SET available = 0 WHERE id = ?")->execute([$car_id]);

echo json_encode([
    "success"     => "Réservation confirmée !",
    "days"        => $days,
    "total_price" => $total_price
]);
?>