<?php

namespace App\Models;

class MenuItem
{
    public ?int $id;
    public int $menu_id;
    public string $name;
    public string $description;
    public float $price;

    public function __construct(array $data = [])
    {
        $this->id = $data['id'] ?? null;
        $this->menu_id = $data['menu_id'] ?? 0;
        $this->name = $data['name'] ?? '';
        $this->description = $data['description'] ?? '';
        $this->price = $data['price'] ?? 0.0;
    }
}