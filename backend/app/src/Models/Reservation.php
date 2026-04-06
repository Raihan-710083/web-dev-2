<?php

namespace App\Models;

class Reservation
{
    public ?int $id;
    public int $user_id;
    public int $restaurant_id;
    public int $timeslot_id;
    public int $guests;
    public string $status; // 'pending', 'confirmed', 'cancelled'

    public function __construct(array $data = [])
    {
        $this->id = $data['id'] ?? null;
        $this->user_id = $data['user_id'] ?? 0;
        $this->restaurant_id = $data['restaurant_id'] ?? 0;
        $this->timeslot_id = $data['timeslot_id'] ?? 0;
        $this->guests = $data['guests'] ?? 1;
        $this->status = $data['status'] ?? 'pending';
    }
}