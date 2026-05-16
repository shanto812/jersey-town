<?php
/* ============================================================
   JERSEYZONE BD – Update Product API
   update_product.php
   ============================================================ */

require_once 'config.php';
setHeaders();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(false, [], 'Invalid request method');
}

$db = getDB();

try {
    $id          = intval($_POST['id']           ?? 0);
    $name        = sanitize($_POST['name']        ?? '');
    $team_name   = sanitize($_POST['team_name']   ?? '');
    $category    = sanitize($_POST['category']    ?? '');
    $price       = floatval($_POST['price']       ?? 0);
    $old_price   = floatval($_POST['old_price']   ?? 0);
    $stock       = intval($_POST['stock']         ?? 0);
    $rating      = floatval($_POST['rating']      ?? 4.5);
    $sizes       = sanitize($_POST['sizes']       ?? 'S,M,L,XL,XXL');
    $description = sanitize($_POST['description'] ?? '');
    $badge       = sanitize($_POST['badge']       ?? '');
    $image_url   = sanitize($_POST['image_url']   ?? '');

    if ($id <= 0 || !$name || !$category || $price <= 0) {
        jsonResponse(false, [], 'ID, name, category, and price are required');
    }

    /* ── HANDLE IMAGE UPLOAD ── */
    if (!empty($_FILES['image_file']['name'])) {
        $file = $_FILES['image_file'];
        $allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

        if (!in_array($file['type'], $allowed)) {
            jsonResponse(false, [], 'Only JPG, PNG, WebP, GIF images are allowed');
        }

        if ($file['size'] > 5 * 1024 * 1024) {
            jsonResponse(false, [], 'Image size must be less than 5MB');
        }

        if (!is_dir(UPLOAD_DIR)) {
            mkdir(UPLOAD_DIR, 0755, true);
        }

        $ext      = pathinfo($file['name'], PATHINFO_EXTENSION);
        $filename = 'product_' . time() . '_' . uniqid() . '.' . $ext;
        $filepath = UPLOAD_DIR . $filename;

        if (move_uploaded_file($file['tmp_name'], $filepath)) {
            // Delete old image if exists
            $stmtOld = $db->prepare("SELECT image_url FROM products WHERE id = ?");
            $stmtOld->execute([$id]);
            $old = $stmtOld->fetch();
            if ($old && $old['image_url'] && strpos($old['image_url'], 'uploads/') !== false) {
                $oldPath = __DIR__ . '/../' . ltrim($old['image_url'], '../');
                if (file_exists($oldPath)) @unlink($oldPath);
            }
            $image_url = UPLOAD_URL . $filename;
        }
    }

    $is_new = ($badge === 'new') ? 1 : 0;
    $is_hot = ($badge === 'hot') ? 1 : 0;

    $stmt = $db->prepare("
        UPDATE products SET
            name = ?, team_name = ?, category = ?, price = ?, old_price = ?,
            stock = ?, rating = ?, sizes = ?, image_url = ?,
            description = ?, badge = ?, is_new = ?, is_hot = ?
        WHERE id = ?
    ");

    $stmt->execute([
        $name, $team_name, $category, $price, $old_price,
        $stock, $rating, $sizes, $image_url,
        $description, $badge, $is_new, $is_hot, $id
    ]);

    jsonResponse(true, ['product_id' => $id], 'Product updated successfully');

} catch (PDOException $e) {
    jsonResponse(false, [], 'Database error: ' . $e->getMessage());
}
