<?php

namespace App\Repositories;

use App\Models\Reservation;
use App\Utils\Database;
use PDO;

class ReservationRepository implements IReservationRepository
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

        if (!empty($filters['user_id'])) {
            $conditions[] = "user_id = :user_id";
            $params['user_id'] = (int)$filters['user_id'];
        }

        if (!empty($filters['restaurant_id'])) {
            $conditions[] = "restaurant_id = :restaurant_id";
            $params['restaurant_id'] = (int)$filters['restaurant_id'];
        }

        if (!empty($filters['status'])) {
            $conditions[] = "status = :status";
            $params['status'] = $filters['status'];
        }

        $where = $conditions ? ' WHERE ' . implode(' AND ', $conditions) : '';
        $offset = ($page - 1) * $perPage;
        $stmt = $this->db->prepare("SELECT * FROM reservations" . $where . " ORDER BY id DESC LIMIT :limit OFFSET :offset");

        foreach ($params as $key => $value) {
            $stmt->bindValue(':' . $key, $value);
        }
        $stmt->bindValue(':limit', $perPage, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();

        $reservations = [];
        while ($row = $stmt->fetch()) {
            $reservations[] = new Reservation($row);
        }
        return $reservations;
    }

    public function countAll(array $filters = []): int
    {
        $conditions = [];
        $params = [];

        if (!empty($filters['user_id'])) {
            $conditions[] = "user_id = :user_id";
            $params['user_id'] = (int)$filters['user_id'];
        }

        if (!empty($filters['restaurant_id'])) {
            $conditions[] = "restaurant_id = :restaurant_id";
            $params['restaurant_id'] = (int)$filters['restaurant_id'];
        }

        if (!empty($filters['status'])) {
            $conditions[] = "status = :status";
            $params['status'] = $filters['status'];
        }

        $where = $conditions ? ' WHERE ' . implode(' AND ', $conditions) : '';
        $stmt = $this->db->prepare("SELECT COUNT(*) FROM reservations" . $where);
        foreach ($params as $key => $value) {
            $stmt->bindValue(':' . $key, $value);
        }
        $stmt->execute();
        return (int)$stmt->fetchColumn();
    }

    public function getById(int $id): ?Reservation
    {
        $stmt = $this->db->prepare("SELECT * FROM reservations WHERE id = ?");
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        return $row ? new Reservation($row) : null;
    }

    public function create(Reservation $reservation): Reservation
    {
        $stmt = $this->db->prepare("INSERT INTO reservations (user_id, restaurant_id, timeslot_id, guests, status) VALUES (?, ?, ?, ?, ?)");
        $stmt->execute([$reservation->user_id, $reservation->restaurant_id, $reservation->timeslot_id, $reservation->guests, $reservation->status]);
        $reservation->id = (int)$this->db->lastInsertId();
        return $reservation;
    }

    public function update(Reservation $reservation): bool
    {
        $stmt = $this->db->prepare("UPDATE reservations SET user_id = ?, restaurant_id = ?, timeslot_id = ?, guests = ?, status = ? WHERE id = ?");
        $stmt->execute([$reservation->user_id, $reservation->restaurant_id, $reservation->timeslot_id, $reservation->guests, $reservation->status, $reservation->id]);
        return $stmt->rowCount() > 0;
    }

    public function delete(int $id): bool
    {
        $stmt = $this->db->prepare("DELETE FROM reservations WHERE id = ?");
        $stmt->execute([$id]);
        return $stmt->rowCount() > 0;
    }
}
