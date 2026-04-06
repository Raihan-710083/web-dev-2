<?php

namespace App\Repositories;

use App\Models\Menu;

interface IMenuRepository
{
    /**
     * @return Menu[]
     */
    public function getAll(array $filters = [], int $page = 1, int $perPage = 10): array;

    public function countAll(array $filters = []): int;

    public function getById(int $id): ?Menu;

    public function create(Menu $menu): Menu;

    public function update(Menu $menu): bool;

    public function delete(int $id): bool;
}
