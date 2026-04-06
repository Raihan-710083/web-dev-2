<?php

namespace App\Services;

use App\Models\Timeslot;
use App\Repositories\ITimeslotRepository;
use App\Repositories\TimeslotRepository;

class TimeslotService implements ITimeslotService
{
    private ITimeslotRepository $repository;

    public function __construct()
    {
        $this->repository = new TimeslotRepository();
    }

    public function getAll(array $filters = [], int $page = 1, int $perPage = 10): array
    {
        return $this->repository->getAll($filters, $page, $perPage);
    }

    public function countAll(array $filters = []): int
    {
        return $this->repository->countAll($filters);
    }

    public function getById(int $id): ?Timeslot
    {
        return $this->repository->getById($id);
    }

    public function create(Timeslot $timeslot): Timeslot
    {
        return $this->repository->create($timeslot);
    }

    public function update(Timeslot $timeslot): bool
    {
        return $this->repository->update($timeslot);
    }

    public function delete(int $id): bool
    {
        return $this->repository->delete($id);
    }
}
