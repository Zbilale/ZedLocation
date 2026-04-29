<?php
session_start();
header('Content-Type: application/json');

if (empty($_SESSION['is_admin']) || !$_SESSION['is_admin']) {
    echo json_encode(["error" => "Accès refusé."]);
    exit;
}
?>
