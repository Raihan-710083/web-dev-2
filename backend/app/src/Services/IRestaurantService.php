<?php

namespace App\Services;

use App\Models\Restaurant;
use App\Repositories\IRestaurantRepository;
use App\Repositories\RestaurantRepository;

interface IRestaurantService
{
    /**
     * @return Restaurant[]
     */
    public function getAll(array $filters = [], int $page = 1, int $perPage = 10): array;

    public function countAll(array $filters = []): int;

    public function getById(int $id): ?Restaurant;

    public function create(Restaurant $restaurant): Restaurant;

    public function update(Restaurant $restaurant): bool;

    public function delete(int $id): bool;
}
