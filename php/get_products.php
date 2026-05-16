<?php
/* ============================================================
   JERSEYZONE BD – Get Products API
   get_products.php
   ============================================================ */

require_once 'config.php';
setHeaders();

$db = getDB();

try {
    $id         = isset($_GET['id'])         ? (int)$_GET['id']         : 0;
    $cat        = isset($_GET['cat'])        ? sanitize($_GET['cat'])    : '';
    $filter     = isset($_GET['filter'])     ? sanitize($_GET['filter']) : '';
    $search     = isset($_GET['search'])     ? sanitize($_GET['search']) : '';
    $limit      = isset($_GET['limit'])      ? (int)$_GET['limit']      : 0;
    $all        = isset($_GET['all'])        ? true                      : false;
    $countOnly  = isset($_GET['count_only']) ? true                      : false;
    $stats      = isset($_GET['stats'])      ? true                      : false;

    /* ── STATS ── */
    if ($stats) {
        $stmtP = $db->query("SELECT COUNT(*) as cnt FROM products");
        $totalProducts = $stmtP->fetch()['cnt'];

        $stmtO = $db->query("SELECT COUNT(*) as cnt, SUM(total) as revenue FROM orders");
        $ordRow = $stmtO->fetch();
        $totalOrders = $ordRow['cnt'];
        $totalRevenue = $ordRow['revenue'] ?? 0;

        $stmtPend = $db->query("SELECT COUNT(*) as cnt FROM orders WHERE status = 'pending'");
        $pending = $stmtPend->fetch()['cnt'];

        $stmtCats = $db->query("SELECT category as name, COUNT(*) as count FROM products GROUP BY category ORDER BY count DESC");
        $cats = $stmtCats->fetchAll();

        jsonResponse(true, [
            'stats' => [
                'products'   => $totalProducts,
                'orders'     => $totalOrders,
                'revenue'    => $totalRevenue,
                'pending'    => $pending,
                'categories' => $cats
            ]
        ]);
    }

    /* ── SINGLE PRODUCT ── */
    if ($id > 0) {
        $stmt = $db->prepare("SELECT * FROM products WHERE id = ?");
        $stmt->execute([$id]);
        $product = $stmt->fetch();

        if (!$product) {
            jsonResponse(false, [], 'Product not found');
        }
        jsonResponse(true, ['product' => $product]);
    }

    /* ── COUNT ONLY ── */
    if ($countOnly) {
        $sql = "SELECT COUNT(*) as count FROM products WHERE 1=1";
        $params = [];
        if ($cat) { $sql .= " AND category = ?"; $params[] = $cat; }
        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        $row = $stmt->fetch();
        jsonResponse(true, ['count' => $row['count']]);
    }

    /* ── BUILD QUERY ── */
    $sql = "SELECT * FROM products WHERE 1=1";
    $params = [];

    if ($cat) {
        $sql .= " AND category = ?";
        $params[] = $cat;
    }

    if ($search) {
        $sql .= " AND (name LIKE ? OR team_name LIKE ? OR description LIKE ?)";
        $s = "%{$search}%";
        $params[] = $s; $params[] = $s; $params[] = $s;
    }

    /* ── FILTER ── */
    switch ($filter) {
        case 'popular':
            $sql .= " ORDER BY review_count DESC, id DESC";
            break;
        case 'flash':
            $sql .= " AND badge = 'flash' ORDER BY id DESC";
            break;
        case 'bestseller':
            $sql .= " AND (badge = 'bestseller' OR review_count > 50) ORDER BY review_count DESC";
            break;
        case 'latest':
        default:
            $sql .= " ORDER BY id DESC";
            break;
    }

    if ($limit > 0 && !$all) {
        $sql .= " LIMIT ?";
        $params[] = $limit;
    }

    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    $products = $stmt->fetchAll();

    jsonResponse(true, ['products' => $products]);

} catch (PDOException $e) {
    jsonResponse(false, [], 'Query failed: ' . $e->getMessage());
}
