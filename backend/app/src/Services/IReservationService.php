<?php

namespace App\Services;

use App\Models\Reservation;

interface IReservationService
{
    /**
     * @return Reservation[]
     */
    public function getAll(array $filters = [], int $page = 1, int $perPage = 10): array;

    public function countAll(array $filters = []): int;

    public function getById(int $id): ?Reservation;

    public function create(Reservation $reservation): Reservation;

    public function update(Reservation $reservation): bool;

    public function delete(int $id): bool;
}
