<?php

namespace App\Repositories;

use App\Models\Restaurant;

interface IRestaurantRepository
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
