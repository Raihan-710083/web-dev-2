<?php

require __DIR__ . '/vendor/autoload.php';

use App\Utils\Database;

try {
    $pdo = Database::getConnection();
    
    $restaurants = [
        [
            'name' => 'Ember & Thyme',
            'description' => 'A warm, design-forward dining room serving fire-roasted vegetables, dry-aged steaks, and seasonal tasting plates.',
            'cuisine' => 'Modern European',
            'location' => 'Amsterdam Centrum',
            'contact' => '+31 20 555 0144',
            'image_url' => 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80'
        ],
        [
            'name' => 'Bella Vista',
            'description' => 'Authentic Italian cuisine with fresh pasta and wood-fired pizzas.',
            'cuisine' => 'Italian',
            'location' => 'Rome Center',
            'contact' => '+39 06 555 0123',
            'image_url' => 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80'
        ],
        [
            'name' => 'Sakura Garden',
            'description' => 'Traditional Japanese sushi and ramen in a serene garden setting.',
            'cuisine' => 'Japanese',
            'location' => 'Tokyo Shibuya',
            'contact' => '+81 3 555 0456',
            'image_url' => 'https://images.unsplash.com/photo-1579027989536-b7b1f875659b?auto=format&fit=crop&w=1200&q=80'
        ]
    ];
    
    $stmt = $pdo->prepare("INSERT INTO restaurants (name, description, cuisine, location, contact, image_url) VALUES (?, ?, ?, ?, ?, ?)");
    
    foreach ($restaurants as $restaurant) {
        $stmt->execute([
            $restaurant['name'],
            $restaurant['description'],
            $restaurant['cuisine'],
            $restaurant['location'],
            $restaurant['contact'],
            $restaurant['image_url']
        ]);
    }
    
    echo "Sample restaurants inserted successfully.\n";
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}