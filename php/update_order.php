<?php
/* ============================================================
   JERSEYZONE BD – Update Order Status API
   update_order.php
   ============================================================ */

require_once 'config.php';
setHeaders();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(false, [], 'Invalid request method');
}

$db = getDB();

try {
    $input  = json_decode(file_get_contents('php://input'), true);
    $id     = intval($input['id']     ?? 0);
    $status = sanitize($input['status'] ?? '');

    $allowed = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

    if ($id <= 0 || !in_array($status, $allowed)) {
        jsonResponse(false, [], 'Invalid order ID or status');
    }

    $stmt = $db->prepare("UPDATE orders SET status = ? WHERE id = ?");
    $stmt->execute([$status, $id]);

    if ($stmt->rowCount() === 0) {
        jsonResponse(false, [], 'Order not found');
    }

    jsonResponse(true, [], 'Order status updated to: ' . $status);

} catch (PDOException $e) {
    jsonResponse(false, [], 'Database error: ' . $e->getMessage());
}
