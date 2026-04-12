<?php

namespace App\Utils;

use PDO;
use PDOException;

class Database
{
    private static ?PDO $instance = null;

    private static function futureDate(int $daysAhead): string
    {
        $date = new \DateTimeImmutable('today');
        return $date->modify(sprintf('+%d days', $daysAhead))->format('Y-m-d');
    }

    public static function getConnection(): PDO
    {
        if (self::$instance === null) {
            try {
                $host = getenv('DB_HOST') ?: 'mysql';
                $db = getenv('DB_NAME') ?: 'tabletrail_backend_db';
                $user = getenv('DB_USER') ?: 'developer';
                $pass = getenv('DB_PASS') ?: 'secret123';
                $charset = 'utf8mb4';

                $dsn = "mysql:host=$host;dbname=$db;charset=$charset";
                $options = [
                    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::ATTR_EMULATE_PREPARES   => false,
                ];
                self::$instance = new PDO($dsn, $user, $pass, $options);
                self::ensureSchema(self::$instance);
            } catch (PDOException $e) {
                throw new PDOException($e->getMessage(), (int)$e->getCode());
            }
        }
        return self::$instance;
    }

    private static function ensureSchema(PDO $connection): void
    {
        $schemaFile = __DIR__ . '/../../schema.sql';
        if (file_exists($schemaFile)) {
            $schemaSql = file_get_contents($schemaFile);
            if ($schemaSql !== false) {
                foreach (array_filter(array_map('trim', explode(';', $schemaSql))) as $statement) {
                    if ($statement !== '') {
                        $connection->exec($statement);
                    }
                }
            }
        }

        self::ensureUsersTableShape($connection);
        self::seedDemoUsers($connection);
        self::seedDemoCatalog($connection);
    }

    private static function ensureUsersTableShape(PDO $connection): void
    {
        $stmt = $connection->query("SHOW COLUMNS FROM users LIKE 'name'");
        $hasNameColumn = $stmt !== false && $stmt->fetch() !== false;

        if (!$hasNameColumn) {
            $connection->exec("ALTER TABLE users ADD COLUMN name VARCHAR(255) NOT NULL DEFAULT '' AFTER id");
        }
    }

    private static function seedDemoUsers(PDO $connection): void
    {
        $demoUsers = [
            [
                'name' => 'Floor Manager',
                'email' => 'admin@tabletrail.demo',
                'password' => 'admin123',
                'role' => 'admin',
            ],
            [
                'name' => 'Jamie Rivera',
                'email' => 'jamie@tabletrail.demo',
                'password' => 'welcome123',
                'role' => 'user',
            ],
        ];

        $findUser = $connection->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
        $insertUser = $connection->prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)');

        foreach ($demoUsers as $user) {
            $findUser->execute([$user['email']]);
            if ($findUser->fetch() !== false) {
                continue;
            }

            $insertUser->execute([
                $user['name'],
                $user['email'],
                password_hash($user['password'], PASSWORD_DEFAULT),
                $user['role'],
            ]);
        }
    }

    private static function seedDemoCatalog(PDO $connection): void
    {
        $restaurantCount = (int)$connection->query('SELECT COUNT(*) FROM restaurants')->fetchColumn();
        if ($restaurantCount > 0) {
            // Only seed the starter catalog once for a fresh database.
            return;
        }

        $insertRestaurant = $connection->prepare('INSERT INTO restaurants (name, description, cuisine, location, contact, image_url) VALUES (?, ?, ?, ?, ?, ?)');
        $insertMenu = $connection->prepare('INSERT INTO menus (restaurant_id, name) VALUES (?, ?)');
        $insertMenuItem = $connection->prepare('INSERT INTO menu_items (menu_id, name, description, price) VALUES (?, ?, ?, ?)');
        $insertTimeslot = $connection->prepare('INSERT INTO timeslots (restaurant_id, date, time, available_slots) VALUES (?, ?, ?, ?)');

        foreach (self::getDemoRestaurants() as $restaurant) {
            self::insertDemoRestaurant($connection, $insertRestaurant, $insertMenu, $insertMenuItem, $insertTimeslot, $restaurant);
        }
    }

    private static function getDemoRestaurants(): array
    {
        return [
            [
                'name' => 'Ember & Thyme',
                'description' => 'A warm, design-forward dining room serving fire-roasted vegetables, dry-aged steaks, and seasonal tasting plates a short walk from the canals.',
                'cuisine' => 'Modern European',
                'location' => 'Amsterdam Centrum',
                'contact' => '+31 20 555 0144',
                'image_url' => 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
                'menu' => [
                    'name' => 'Main Menu',
                    'items' => [
                        ['name' => 'Charred Leek Veloute', 'description' => 'Silky leek soup with smoked hazelnut crumb and brown butter oil.', 'price' => 13.00],
                        ['name' => 'Dry-Aged Ribeye', 'description' => 'Grass-fed ribeye with confit shallots and peppercorn jus.', 'price' => 36.00],
                    ],
                ],
                'timeslots' => [
                    ['date' => self::futureDate(1), 'time' => '18:00:00', 'available_slots' => 8],
                    ['date' => self::futureDate(1), 'time' => '20:15:00', 'available_slots' => 6],
                    ['date' => self::futureDate(2), 'time' => '19:00:00', 'available_slots' => 10],
                ],
            ],
            [
                'name' => 'Saffron Harbor',
                'description' => 'Fresh seafood, bright mezze, and sunset views come together in a lively waterfront space focused on shared plates and long-table dinners.',
                'cuisine' => 'Mediterranean',
                'location' => 'Rotterdam Waterfront',
                'contact' => '+31 10 555 0198',
                'image_url' => 'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1200&q=80',
                'menu' => [
                    'name' => 'Coastal Menu',
                    'items' => [
                        ['name' => 'Whipped Feta', 'description' => 'Roasted peppers, chili honey, and grilled sourdough.', 'price' => 11.00],
                        ['name' => 'Harissa Sea Bass', 'description' => 'Line-caught sea bass with saffron potatoes and herbs.', 'price' => 28.00],
                    ],
                ],
                'timeslots' => [
                    ['date' => self::futureDate(1), 'time' => '17:30:00', 'available_slots' => 12],
                    ['date' => self::futureDate(1), 'time' => '19:45:00', 'available_slots' => 7],
                    ['date' => self::futureDate(3), 'time' => '18:30:00', 'available_slots' => 9],
                ],
            ],
            [
                'name' => 'Juniper House',
                'description' => 'An intimate tasting room pairing inventive pan-Asian dishes with botanical cocktails, designed for date nights, celebrations, and chef-led menu journeys.',
                'cuisine' => 'Contemporary Asian',
                'location' => 'Utrecht Oudegracht',
                'contact' => '+31 30 555 0130',
                'image_url' => 'https://images.unsplash.com/photo-1559329007-40df8a9345d8?auto=format&fit=crop&w=1200&q=80',
                'menu' => [
                    'name' => 'Tasting Highlights',
                    'items' => [
                        ['name' => 'Miso Eggplant Bao', 'description' => 'Steamed bao buns with lacquered eggplant and sesame crunch.', 'price' => 14.00],
                        ['name' => 'Yuzu Hamachi', 'description' => 'Yellowtail sashimi with yuzu kosho and radish ribbons.', 'price' => 18.00],
                    ],
                ],
                'timeslots' => [
                    ['date' => self::futureDate(2), 'time' => '18:15:00', 'available_slots' => 10],
                    ['date' => self::futureDate(2), 'time' => '20:30:00', 'available_slots' => 6],
                    ['date' => self::futureDate(4), 'time' => '19:15:00', 'available_slots' => 8],
                ],
            ],
        ];
    }

    private static function insertDemoRestaurant(PDO $connection, \PDOStatement $insertRestaurant, \PDOStatement $insertMenu, \PDOStatement $insertMenuItem, \PDOStatement $insertTimeslot, array $restaurant): void
    {
        $insertRestaurant->execute([
            $restaurant['name'],
            $restaurant['description'],
            $restaurant['cuisine'],
            $restaurant['location'],
            $restaurant['contact'],
            $restaurant['image_url'],
        ]);

        $restaurantId = (int)$connection->lastInsertId();
        self::insertDemoMenu($connection, $insertMenu, $insertMenuItem, $restaurantId, $restaurant['menu']);
        self::insertDemoTimeslots($insertTimeslot, $restaurantId, $restaurant['timeslots']);
    }

    private static function insertDemoMenu(PDO $connection, \PDOStatement $insertMenu, \PDOStatement $insertMenuItem, int $restaurantId, array $menu): void
    {
        $insertMenu->execute([$restaurantId, $menu['name']]);
        $menuId = (int)$connection->lastInsertId();

        foreach ($menu['items'] as $item) {
            $insertMenuItem->execute([$menuId, $item['name'], $item['description'], $item['price']]);
        }
    }

    private static function insertDemoTimeslots(\PDOStatement $insertTimeslot, int $restaurantId, array $timeslots): void
    {
        foreach ($timeslots as $timeslot) {
            $insertTimeslot->execute([$restaurantId, $timeslot['date'], $timeslot['time'], $timeslot['available_slots']]);
        }
    }
}
