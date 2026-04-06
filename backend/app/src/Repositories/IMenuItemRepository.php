<?php

namespace App\Repositories;

use App\Models\MenuItem;

interface IMenuItemRepository
{
    /**
     * @return MenuItem[]
     */
    public function getAll(array $filters = [], int $page = 1, int $perPage = 10): array;

    public function countAll(array $filters = []): int;

    public function getById(int $id): ?MenuItem;

    public function create(MenuItem $menuItem): MenuItem;

    public function update(MenuItem $menuItem): bool;

    public function delete(int $id): bool;
}
