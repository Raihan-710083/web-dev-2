<?php

namespace App\Services;

use App\Models\Menu;
use App\Repositories\IMenuRepository;
use App\Repositories\MenuRepository;

class MenuService implements IMenuService
{
    private IMenuRepository $repository;

    public function __construct()
    {
        $this->repository = new MenuRepository();
    }

    public function getAll(array $filters = [], int $page = 1, int $perPage = 10): array
    {
        return $this->repository->getAll($filters, $page, $perPage);
    }

    public function countAll(array $filters = []): int
    {
        return $this->repository->countAll($filters);
    }

    public function getById(int $id): ?Menu
    {
        return $this->repository->getById($id);
    }

    public function create(Menu $menu): Menu
    {
        return $this->repository->create($menu);
    }

    public function update(Menu $menu): bool
    {
        return $this->repository->update($menu);
    }

    public function delete(int $id): bool
    {
        return $this->repository->delete($id);
    }
}
