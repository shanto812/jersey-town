-- ============================================================
-- JERSEYZONE BD – Database Schema
-- Database: jerseyto_build
-- ============================================================

-- Use this database
CREATE DATABASE IF NOT EXISTS `jerseyto_build`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `jerseyto_build`;

-- ============================================================
-- TABLE: products
-- ============================================================
CREATE TABLE IF NOT EXISTS `products` (
  `id`           INT(11)        NOT NULL AUTO_INCREMENT,
  `name`         VARCHAR(255)   NOT NULL,
  `team_name`    VARCHAR(150)   DEFAULT NULL,
  `category`     ENUM('football','cricket','basketball','training','sneakers','accessories') NOT NULL,
  `price`        DECIMAL(10,2)  NOT NULL DEFAULT 0.00,
  `old_price`    DECIMAL(10,2)  DEFAULT 0.00,
  `stock`        INT(11)        NOT NULL DEFAULT 10,
  `rating`       DECIMAL(3,1)   DEFAULT 4.5,
  `review_count` INT(11)        DEFAULT 0,
  `sizes`        VARCHAR(100)   DEFAULT 'S,M,L,XL,XXL',
  `image_url`    TEXT           DEFAULT NULL,
  `description`  TEXT           DEFAULT NULL,
  `badge`        ENUM('','new','hot','flash','bestseller') DEFAULT '',
  `is_new`       TINYINT(1)     DEFAULT 0,
  `is_hot`       TINYINT(1)     DEFAULT 0,
  `created_at`   TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`   TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_category` (`category`),
  INDEX `idx_badge`    (`badge`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABLE: orders
-- ============================================================
CREATE TABLE IF NOT EXISTS `orders` (
  `id`              INT(11)       NOT NULL AUTO_INCREMENT,
  `customer_name`   VARCHAR(150)  NOT NULL,
  `phone`           VARCHAR(20)   NOT NULL,
  `whatsapp`        VARCHAR(20)   DEFAULT NULL,
  `city`            VARCHAR(100)  NOT NULL,
  `address`         TEXT          NOT NULL,
  `notes`           TEXT          DEFAULT NULL,
  `payment_method`  VARCHAR(50)   DEFAULT 'cod',
  `delivery_charge` DECIMAL(10,2) DEFAULT 80.00,
  `subtotal`        DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `total`           DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `items`           LONGTEXT      DEFAULT NULL,
  `status`          ENUM('pending','confirmed','shipped','delivered','cancelled') DEFAULT 'pending',
  `created_at`      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_status`  (`status`),
  INDEX `idx_phone`   (`phone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- SAMPLE PRODUCTS DATA (Demo Products)
-- ============================================================
INSERT INTO `products`
  (`name`, `team_name`, `category`, `price`, `old_price`, `stock`, `rating`, `review_count`, `sizes`, `image_url`, `description`, `badge`, `is_new`, `is_hot`)
VALUES
  ('Barcelona Home Jersey 2024/25',       'FC Barcelona',    'football',    1200, 1500, 25, 4.8, 156, 'S,M,L,XL,XXL', 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=400&q=80', 'Official FC Barcelona home jersey 2024/25 season. Premium quality.',  'bestseller', 0, 1),
  ('Real Madrid Away Kit 2024',           'Real Madrid',     'football',    1350, 1700, 18, 4.7, 98,  'S,M,L,XL,XXL', 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&q=80', 'Real Madrid away kit – premium breathable fabric.',                   'hot',        0, 1),
  ('Manchester City Home Jersey',         'Man City',        'football',    1100, 1400, 30, 4.6, 74,  'S,M,L,XL,XXL', 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?w=400&q=80', 'Manchester City official home jersey. Authentic quality.',             'new',        1, 0),
  ('Bangladesh Cricket Jersey 2024',      'Bangladesh',      'cricket',     950,  1200, 40, 4.9, 210, 'S,M,L,XL,XXL', 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=400&q=80', 'Official Bangladesh national cricket team jersey. ODI Edition.',       'bestseller', 0, 1),
  ('India Cricket Test Jersey',           'India',           'cricket',     1050, 1300, 22, 4.7, 134, 'S,M,L,XL,XXL', 'https://images.unsplash.com/photo-1540747913346-19212a4b27a1?w=400&q=80', 'India national team cricket jersey. Premium stitching.',               '',           0, 0),
  ('Pakistan T20 Cricket Jersey',         'Pakistan',        'cricket',     900,  1100, 35, 4.5, 88,  'S,M,L,XL,XXL', 'https://images.unsplash.com/photo-1593766827886-7b0e9bb6e15e?w=400&q=80', 'Pakistan T20 cricket jersey – vibrant green, official cut.',           'new',        1, 0),
  ('Lakers #23 LeBron Basketball Jersey', 'LA Lakers',       'basketball',  1500, 1800, 15, 4.8, 167, 'S,M,L,XL,XXL', 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=400&q=80', 'Lakers LeBron #23 basketball jersey. Authentic NBA replica.',           'hot',        0, 1),
  ('Chicago Bulls #23 Jersey',            'Chicago Bulls',   'basketball',  1400, 1700, 20, 4.7, 122, 'S,M,L,XL,XXL', 'https://images.unsplash.com/photo-1608245449230-4ac19066d2d0?w=400&q=80', 'Chicago Bulls Michael Jordan #23 throwback jersey.',                  'bestseller', 0, 1),
  ('Pro Training Kit – Black Edition',    'JerseyZone Pro',  'training',    800,  1000, 50, 4.5, 67,  'S,M,L,XL,XXL', 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&q=80', 'Premium black training kit – moisture wicking, 4-way stretch.',        'new',        1, 0),
  ('Nike Air Max 270 – White',            'Nike',            'sneakers',    3500, 4200, 12, 4.9, 289, '38,39,40,41,42,43,44,45', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80', 'Nike Air Max 270. Ultimate comfort and iconic style.',                 'bestseller', 0, 1),
  ('Adidas Ultraboost 22',                'Adidas',          'sneakers',    3800, 4500, 8,  4.8, 201, '38,39,40,41,42,43,44',    'https://images.unsplash.com/photo-1608231387042-66d1773d3028?w=400&q=80', 'Adidas Ultraboost 22 – responsive BOOST cushioning.',                  'flash',      0, 1),
  ('Sports Water Bottle 1L',              'JerseyZone',      'accessories', 250,  350,  100, 4.4, 45, 'OneSize', 'https://images.unsplash.com/photo-1610824352934-c10d87b700cc?w=400&q=80', 'BPA-free sports water bottle. 1 litre capacity.',                      '',           0, 0),
  ('PSG Home Jersey 2024',                'Paris Saint-Germain', 'football', 1280, 1600, 20, 4.6, 89, 'S,M,L,XL,XXL', 'https://images.unsplash.com/photo-1540747913346-19212a4b27a1?w=400&q=80', 'PSG official home jersey 2024 season. Navy blue classic.',            'flash',      0, 0),
  ('Arsenal Home Kit 2024/25',            'Arsenal FC',      'football',    1150, 1450, 28, 4.5, 76,  'S,M,L,XL,XXL', 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?w=400&q=80', 'Arsenal home kit – classic red and white design.',                    'new',        1, 0),
  ('Sports Headband Pack (3 pcs)',        'JerseyZone',      'accessories', 150,  200,  80,  4.3, 33,  'OneSize', 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=400&q=80', 'Sweat-absorbing sports headband pack – 3 colour set.',                '',           0, 0),
  ('Chelsea Away Jersey 2024',            'Chelsea FC',      'football',    1200, 1500, 15, 4.4, 54,  'S,M,L,XL,XXL', 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&q=80', 'Chelsea FC away jersey 2024/25. Premium authentic quality.',           'flash',      0, 0);

-- Done!
SELECT 'Database setup complete! JerseyZoneBD is ready.' AS message;
