<?php

namespace App\Models;

class Timeslot
{
    public ?int $id;
    public int $restaurant_id;
    public string $date; // YYYY-MM-DD
    public string $time; // HH:MM
    public int $available_slots;

    public function __construct(array $data = [])
    {
        $this->id = $data['id'] ?? null;
        $this->restaurant_id = $data['restaurant_id'] ?? 0;
        $this->date = $data['date'] ?? '';
        $this->time = $data['time'] ?? '';
        $this->available_slots = $data['available_slots'] ?? 0;
    }
}