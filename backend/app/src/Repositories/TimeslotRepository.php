<?php

namespace App\Repositories;

use App\Models\Timeslot;
use App\Utils\Database;
use PDO;

class TimeslotRepository implements ITimeslotRepository
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function getAll(array $filters = [], int $page = 1, int $perPage = 10): array
    {
        $conditions = [];
        $params = [];

        if (!empty($filters['restaurant_id'])) {
            $conditions[] = "restaurant_id = :restaurant_id";
            $params['restaurant_id'] = (int)$filters['restaurant_id'];
        }

        if (!empty($filters['date'])) {
            $conditions[] = "date = :date";
            $params['date'] = $filters['date'];
        }

        $where = $conditions ? ' WHERE ' . implode(' AND ', $conditions) : '';
        $offset = ($page - 1) * $perPage;
        $stmt = $this->db->prepare("SELECT * FROM timeslots" . $where . " ORDER BY date ASC, time ASC LIMIT :limit OFFSET :offset");

        foreach ($params as $key => $value) {
            $stmt->bindValue(':' . $key, $value);
        }
        $stmt->bindValue(':limit', $perPage, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();

        $timeslots = [];
        while ($row = $stmt->fetch()) {
            $timeslots[] = new Timeslot($row);
        }
        return $timeslots;
    }

    public function countAll(array $filters = []): int
    {
        $conditions = [];
        $params = [];

        if (!empty($filters['restaurant_id'])) {
            $conditions[] = "restaurant_id = :restaurant_id";
            $params['restaurant_id'] = (int)$filters['restaurant_id'];
        }

        if (!empty($filters['date'])) {
            $conditions[] = "date = :date";
            $params['date'] = $filters['date'];
        }

        $where = $conditions ? ' WHERE ' . implode(' AND ', $conditions) : '';
        $stmt = $this->db->prepare("SELECT COUNT(*) FROM timeslots" . $where);
        foreach ($params as $key => $value) {
            $stmt->bindValue(':' . $key, $value);
        }
        $stmt->execute();
        return (int)$stmt->fetchColumn();
    }

    public function getById(int $id): ?Timeslot
    {
        $stmt = $this->db->prepare("SELECT * FROM timeslots WHERE id = ?");
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        return $row ? new Timeslot($row) : null;
    }

    public function create(Timeslot $timeslot): Timeslot
    {
        $stmt = $this->db->prepare("INSERT INTO timeslots (restaurant_id, date, time, available_slots) VALUES (?, ?, ?, ?)");
        $stmt->execute([$timeslot->restaurant_id, $timeslot->date, $timeslot->time, $timeslot->available_slots]);
        $timeslot->id = (int)$this->db->lastInsertId();
        return $timeslot;
    }

    public function update(Timeslot $timeslot): bool
    {
        $stmt = $this->db->prepare("UPDATE timeslots SET restaurant_id = ?, date = ?, time = ?, available_slots = ? WHERE id = ?");
        $stmt->execute([$timeslot->restaurant_id, $timeslot->date, $timeslot->time, $timeslot->available_slots, $timeslot->id]);
        return $stmt->rowCount() > 0;
    }

    public function delete(int $id): bool
    {
        $stmt = $this->db->prepare("DELETE FROM timeslots WHERE id = ?");
        $stmt->execute([$id]);
        return $stmt->rowCount() > 0;
    }
}
