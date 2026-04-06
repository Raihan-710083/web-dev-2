<?php

namespace App\Models;

class Menu
{
    public ?int $id;
    public int $restaurant_id;
    public string $name; // e.g., 'Lunch', 'Dinner'

    public function __construct(array $data = [])
    {
        $this->id = $data['id'] ?? null;
        $this->restaurant_id = $data['restaurant_id'] ?? 0;
        $this->name = $data['name'] ?? '';
    }
}