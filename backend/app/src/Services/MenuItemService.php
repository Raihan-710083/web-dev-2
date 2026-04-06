<?php

namespace App\Services;

use App\Models\MenuItem;
use App\Repositories\IMenuItemRepository;
use App\Repositories\MenuItemRepository;

class MenuItemService implements IMenuItemService
{
    private IMenuItemRepository $repository;

    public function __construct()
    {
        $this->repository = new MenuItemRepository();
    }

    public function getAll(array $filters = [], int $page = 1, int $perPage = 10): array
    {
        return $this->repository->getAll($filters, $page, $perPage);
    }

    public function countAll(array $filters = []): int
    {
        return $this->repository->countAll($filters);
    }

    public function getById(int $id): ?MenuItem
    {
        return $this->repository->getById($id);
    }

    public function create(MenuItem $menuItem): MenuItem
    {
        return $this->repository->create($menuItem);
    }

    public function update(MenuItem $menuItem): bool
    {
        return $this->repository->update($menuItem);
    }

    public function delete(int $id): bool
    {
        return $this->repository->delete($id);
    }
}
