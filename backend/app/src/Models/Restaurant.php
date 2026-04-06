<?php

namespace App\Models;

class Restaurant
{
    public ?int $id;
    public string $name;
    public string $description;
    public string $cuisine;
    public string $location;
    public string $contact;
    public ?string $image_url;

    public function __construct(array $data = [])
    {
        $this->id = $data['id'] ?? null;
        $this->name = $data['name'] ?? '';
        $this->description = $data['description'] ?? '';
        $this->cuisine = $data['cuisine'] ?? '';
        $this->location = $data['location'] ?? '';
        $this->contact = $data['contact'] ?? '';
        $this->image_url = $data['image_url'] ?? null;
    }
}