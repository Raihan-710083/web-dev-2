<?php

require __DIR__ . '/vendor/autoload.php';

use App\Utils\Database;

try {
    $pdo = Database::getConnection();

    $users = [
        [
            'name' => 'Floor Manager',
            'email' => 'admin@tabletrail.demo',
            'password' => password_hash('admin123', PASSWORD_DEFAULT),
            'role' => 'admin'
        ],
        [
            'name' => 'Jamie Rivera',
            'email' => 'jamie@tabletrail.demo',
            'password' => password_hash('welcome123', PASSWORD_DEFAULT),
            'role' => 'user'
        ]
    ];

    $stmt = $pdo->prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)");

    foreach ($users as $user) {
        $stmt->execute([
            $user['name'],
            $user['email'],
            $user['password'],
            $user['role']
        ]);
    }

    echo "Sample users inserted successfully.\n";
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}