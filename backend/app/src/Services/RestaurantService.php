<?php

namespace App\Services;

use App\Models\Restaurant;
use App\Repositories\IRestaurantRepository;
use App\Repositories\RestaurantRepository;

class RestaurantService implements IRestaurantService
{
    private IRestaurantRepository $repository;

    public function __construct()
    {
        $this->repository = new RestaurantRepository();
    }

    /**
     * @return Restaurant[]
     */
    public function getAll(array $filters = [], int $page = 1, int $perPage = 10): array
    {
        return $this->repository->getAll($filters, $page, $perPage);
    }

    public function countAll(array $filters = []): int
    {
        return $this->repository->countAll($filters);
    }

    public function getById(int $id): ?Restaurant
    {
        return $this->repository->getById($id);
    }

    public function create(Restaurant $restaurant): Restaurant
    {
        return $this->repository->create($restaurant);
    }

    public function update(Restaurant $restaurant): bool
    {
        return $this->repository->update($restaurant);
    }

    public function delete(int $id): bool
    {
        return $this->repository->delete($id);
    }
}
