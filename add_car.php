<?php
session_start();
require_once 'db.php';
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(["error" => "Méthode non autorisée"]);
    exit;
}

$brand       = trim($_POST['brand'] ?? '');
$model       = trim($_POST['model'] ?? '');
$year        = intval($_POST['year'] ?? 0);
$price       = floatval($_POST['price'] ?? 0);
$description = trim($_POST['description'] ?? '');
$available   = intval($_POST['available'] ?? 1);

if (!$brand || !$model || !$year || !$price) {
    echo json_encode(["error" => "Marque, modèle, année et prix sont obligatoires."]);
    exit;
}

$image_path = '';

// Handle image upload
if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
    $upload_dir = 'uploads/';
    if (!is_dir($upload_dir)) mkdir($upload_dir, 0755, true);

    $ext       = strtolower(pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION));
    $allowed   = ['jpg', 'jpeg', 'png', 'webp'];
    if (!in_array($ext, $allowed)) {
        echo json_encode(["error" => "Format d'image non supporté. Utilisez JPG, PNG ou WEBP."]);
        exit;
    }

    $filename   = uniqid('car_', true) . '.' . $ext;
    $dest       = $upload_dir . $filename;

    if (move_uploaded_file($_FILES['image']['tmp_name'], $dest)) {
        $image_path = $dest;
    } else {
        echo json_encode(["error" => "Erreur lors de l'upload de l'image."]);
        exit;
    }
} elseif (!empty($_POST['image_url'])) {
    $image_path = trim($_POST['image_url']);
}

$stmt = $pdo->prepare("INSERT INTO cars (brand, model, year, price_per_day, description, image_path, available) VALUES (?,?,?,?,?,?,?)");
$stmt->execute([$brand, $model, $year, $price, $description, $image_path, $available]);

echo json_encode(["success" => "Voiture ajoutée avec succès !"]);
?>
