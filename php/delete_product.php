<?php
/* ============================================================
   JERSEYZONE BD – Delete Product API
   delete_product.php
   ============================================================ */

require_once 'config.php';
setHeaders();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(false, [], 'Invalid request method');
}

$db = getDB();

try {
    $input = json_decode(file_get_contents('php://input'), true);
    $id = intval($input['id'] ?? 0);

    if ($id <= 0) {
        jsonResponse(false, [], 'Invalid product ID');
    }

    /* ── GET IMAGE TO DELETE ── */
    $stmt = $db->prepare("SELECT image_url FROM products WHERE id = ?");
    $stmt->execute([$id]);
    $product = $stmt->fetch();

    if (!$product) {
        jsonResponse(false, [], 'Product not found');
    }

    /* ── DELETE FROM DB ── */
    $stmtDel = $db->prepare("DELETE FROM products WHERE id = ?");
    $stmtDel->execute([$id]);

    /* ── DELETE IMAGE FILE ── */
    if ($product['image_url'] && strpos($product['image_url'], 'uploads/') !== false) {
        $imgPath = __DIR__ . '/../' . ltrim($product['image_url'], '../');
        if (file_exists($imgPath)) {
            @unlink($imgPath);
        }
    }

    jsonResponse(true, [], 'Product deleted successfully');

} catch (PDOException $e) {
    jsonResponse(false, [], 'Database error: ' . $e->getMessage());
}
