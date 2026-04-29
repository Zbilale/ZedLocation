<?php
require_once 'admin_guard.php';
require_once 'db.php';

$action = $_GET['action'] ?? 'stats';

if ($action === 'stats') {
    $totalCars   = $pdo->query("SELECT COUNT(*) FROM cars")->fetchColumn();
    $dispoCars   = $pdo->query("SELECT COUNT(*) FROM cars WHERE available=1")->fetchColumn();
    $loueCars    = $pdo->query("SELECT COUNT(*) FROM cars WHERE available=0")->fetchColumn();
    $totalUsers  = $pdo->query("SELECT COUNT(*) FROM users")->fetchColumn();
    $totalRes    = $pdo->query("SELECT COUNT(*) FROM reservations")->fetchColumn();
    $pendingRes  = $pdo->query("SELECT COUNT(*) FROM reservations WHERE status='pending'")->fetchColumn();
    $revenue     = $pdo->query("SELECT COALESCE(SUM(total_price),0) FROM reservations WHERE status='confirmed'")->fetchColumn();

    echo json_encode([
        'total_cars'   => $totalCars,
        'dispo_cars'   => $dispoCars,
        'loue_cars'    => $loueCars,
        'total_users'  => $totalUsers,
        'total_res'    => $totalRes,
        'pending_res'  => $pendingRes,
        'revenue'      => $revenue
    ]);

} elseif ($action === 'cars') {
    $cars = $pdo->query("SELECT * FROM cars ORDER BY created_at DESC")->fetchAll();
    echo json_encode($cars);

} elseif ($action === 'users') {
    $users = $pdo->query("SELECT id, fullname, username, email, created_at FROM users ORDER BY created_at DESC")->fetchAll();
    echo json_encode($users);

} elseif ($action === 'reservations') {
    $res = $pdo->query("
        SELECT r.*, u.fullname, u.email, c.brand, c.model
        FROM reservations r
        JOIN users u ON r.user_id = u.id
        JOIN cars c ON r.car_id = c.id
        ORDER BY r.created_at DESC
    ")->fetchAll();
    echo json_encode($res);
}
?>
