<?php

require __DIR__ . '/vendor/autoload.php';

use App\Utils\Database;

try {
    $pdo = Database::getConnection();
    
    $sql = file_get_contents(__DIR__ . '/schema.sql');
    
    $pdo->exec($sql);
    
    echo "Database initialized successfully.\n";
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}