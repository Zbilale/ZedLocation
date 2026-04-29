<?php
require_once 'admin_guard.php';
require_once 'db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(["error" => "Méthode non autorisée"]);
    exit;
}

$id          = intval($_POST['id'] ?? 0);
$brand       = trim($_POST['brand'] ?? '');
$model       = trim($_POST['model'] ?? '');
$year        = intval($_POST['year'] ?? 0);
$price       = floatval($_POST['price'] ?? 0);
$description = trim($_POST['description'] ?? '');
$available   = intval($_POST['available'] ?? 1);
$image_path  = trim($_POST['image_url'] ?? '');

if (!$id || !$brand || !$model || !$year || !$price) {
    echo json_encode(["error" => "Champs obligatoires manquants."]);
    exit;
}

// Handle new image upload
if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
    $upload_dir = 'uploads/';
    if (!is_dir($upload_dir)) mkdir($upload_dir, 0755, true);
    $ext     = strtolower(pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION));
    $allowed = ['jpg','jpeg','png','webp'];
    if (!in_array($ext, $allowed)) {
        echo json_encode(["error" => "Format non supporté."]);
        exit;
    }
    $filename = uniqid('car_', true) . '.' . $ext;
    if (move_uploaded_file($_FILES['image']['tmp_name'], $upload_dir . $filename)) {
        $image_path = $upload_dir . $filename;
    }
}

// If no new image provided, keep existing
if (empty($image_path)) {
    $existing = $pdo->prepare("SELECT image_path FROM cars WHERE id=?");
    $existing->execute([$id]);
    $row = $existing->fetch();
    $image_path = $row['image_path'] ?? '';
}

$stmt = $pdo->prepare("UPDATE cars SET brand=?, model=?, year=?, price_per_day=?, description=?, image_path=?, available=? WHERE id=?");
$stmt->execute([$brand, $model, $year, $price, $description, $image_path, $available, $id]);

echo json_encode(["success" => "Voiture mise à jour avec succès."]);
?>
