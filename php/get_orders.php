<?php
/* ============================================================
   JERSEYZONE BD – Get Orders API
   get_orders.php
   ============================================================ */

require_once 'config.php';
setHeaders();

$db = getDB();

try {
    $status = isset($_GET['status']) ? sanitize($_GET['status']) : '';
    $limit  = isset($_GET['limit'])  ? (int)$_GET['limit'] : 50;
    $all    = isset($_GET['all'])    ? true : false;

    $sql    = "SELECT * FROM orders WHERE 1=1";
    $params = [];

    if ($status) {
        $sql .= " AND status = ?";
        $params[] = $status;
    }

    $sql .= " ORDER BY id DESC";

    if (!$all && $limit > 0) {
        $sql .= " LIMIT ?";
        $params[] = $limit;
    }

    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    $orders = $stmt->fetchAll();

    jsonResponse(true, ['orders' => $orders]);

} catch (PDOException $e) {
    jsonResponse(false, [], 'Database error: ' . $e->getMessage());
}
