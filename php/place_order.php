<?php
/* ============================================================
   JERSEYZONE BD – Place Order API
   place_order.php
   ============================================================ */

require_once 'config.php';
setHeaders();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(false, [], 'Invalid request method');
}

$db = getDB();

try {
    $input = json_decode(file_get_contents('php://input'), true);

    if (!$input) {
        jsonResponse(false, [], 'Invalid JSON input');
    }

    $customer_name   = sanitize($input['customer_name']  ?? '');
    $phone           = sanitize($input['phone']          ?? '');
    $whatsapp        = sanitize($input['whatsapp']       ?? $phone);
    $city            = sanitize($input['city']           ?? '');
    $address         = sanitize($input['address']        ?? '');
    $notes           = sanitize($input['notes']          ?? '');
    $payment_method  = sanitize($input['payment_method'] ?? 'cod');
    $delivery_charge = floatval($input['delivery_charge'] ?? 80);
    $subtotal        = floatval($input['subtotal']        ?? 0);
    $total           = floatval($input['total']           ?? 0);
    $items           = $input['items'] ?? '[]';

    /* ── VALIDATE ── */
    if (!$customer_name || !$phone || !$city || !$address) {
        jsonResponse(false, [], 'Required fields are missing');
    }

    if (!preg_match('/^01[3-9]\d{8}$/', $phone)) {
        jsonResponse(false, [], 'Invalid phone number format');
    }

    /* ── INSERT ORDER ── */
    $stmt = $db->prepare("
        INSERT INTO orders
            (customer_name, phone, whatsapp, city, address, notes,
             payment_method, delivery_charge, subtotal, total, items, status)
        VALUES
            (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
    ");

    $itemsJson = is_array($items) ? json_encode($items) : $items;

    $stmt->execute([
        $customer_name, $phone, $whatsapp, $city, $address, $notes,
        $payment_method, $delivery_charge, $subtotal, $total, $itemsJson
    ]);

    $orderId = $db->lastInsertId();

    /* ── UPDATE STOCK (Optional) ── */
    $itemsArr = is_array($items) ? $items : json_decode($items, true);
    if ($itemsArr) {
        $stmtStock = $db->prepare("UPDATE products SET stock = stock - ? WHERE id = ? AND stock > 0");
        foreach ($itemsArr as $item) {
            if (isset($item['id']) && isset($item['qty'])) {
                $stmtStock->execute([(int)$item['qty'], (int)$item['id']]);
            }
        }
    }

    jsonResponse(true, ['order_id' => $orderId], 'Order placed successfully');

} catch (PDOException $e) {
    jsonResponse(false, [], 'Database error: ' . $e->getMessage());
}
