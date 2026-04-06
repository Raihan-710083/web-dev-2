<?php

namespace App\Repositories;

use App\Models\Timeslot;

interface ITimeslotRepository
{
    /**
     * @return Timeslot[]
     */
    public function getAll(array $filters = [], int $page = 1, int $perPage = 10): array;

    public function countAll(array $filters = []): int;

    public function getById(int $id): ?Timeslot;

    public function create(Timeslot $timeslot): Timeslot;

    public function update(Timeslot $timeslot): bool;

    public function delete(int $id): bool;
}
