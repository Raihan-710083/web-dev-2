<?php

namespace App\Services;

use App\Models\Reservation;
use App\Repositories\IReservationRepository;
use App\Repositories\ReservationRepository;

class ReservationService implements IReservationService
{
    private IReservationRepository $repository;

    public function __construct()
    {
        $this->repository = new ReservationRepository();
    }

    public function getAll(array $filters = [], int $page = 1, int $perPage = 10): array
    {
        return $this->repository->getAll($filters, $page, $perPage);
    }

    public function countAll(array $filters = []): int
    {
        return $this->repository->countAll($filters);
    }

    public function getById(int $id): ?Reservation
    {
        return $this->repository->getById($id);
    }

    public function create(Reservation $reservation): Reservation
    {
        return $this->repository->create($reservation);
    }

    public function update(Reservation $reservation): bool
    {
        return $this->repository->update($reservation);
    }

    public function delete(int $id): bool
    {
        return $this->repository->delete($id);
    }
}
