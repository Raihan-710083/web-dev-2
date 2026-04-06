<?php

namespace App\Repositories;

use App\Models\Restaurant;
use App\Utils\Database;
use PDO;

class RestaurantRepository implements IRestaurantRepository
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    /**
     * @return Restaurant[]
     */
    public function getAll(array $filters = [], int $page = 1, int $perPage = 10): array
    {
        $conditions = [];
        $params = [];

        if (!empty($filters['cuisine'])) {
            $conditions[] = "cuisine = :cuisine";
            $params['cuisine'] = $filters['cuisine'];
        }

        if (!empty($filters['location'])) {
            $conditions[] = "location LIKE :location";
            $params['location'] = '%' . $filters['location'] . '%';
        }

        if (!empty($filters['search'])) {
            $conditions[] = "(name LIKE :search OR description LIKE :search OR cuisine LIKE :search OR location LIKE :search)";
            $params['search'] = '%' . $filters['search'] . '%';
        }

        $where = $conditions ? ' WHERE ' . implode(' AND ', $conditions) : '';
        $offset = ($page - 1) * $perPage;
        $sql = "SELECT * FROM restaurants" . $where . " ORDER BY id DESC LIMIT :limit OFFSET :offset";
        $stmt = $this->db->prepare($sql);

        foreach ($params as $key => $value) {
            $stmt->bindValue(':' . $key, $value);
        }
        $stmt->bindValue(':limit', $perPage, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();

        $restaurants = [];
        while ($row = $stmt->fetch()) {
            $restaurants[] = new Restaurant($row);
        }
        return $restaurants;
    }

    public function countAll(array $filters = []): int
    {
        $conditions = [];
        $params = [];

        if (!empty($filters['cuisine'])) {
            $conditions[] = "cuisine = :cuisine";
            $params['cuisine'] = $filters['cuisine'];
        }

        if (!empty($filters['location'])) {
            $conditions[] = "location LIKE :location";
            $params['location'] = '%' . $filters['location'] . '%';
        }

        if (!empty($filters['search'])) {
            $conditions[] = "(name LIKE :search OR description LIKE :search OR cuisine LIKE :search OR location LIKE :search)";
            $params['search'] = '%' . $filters['search'] . '%';
        }

        $where = $conditions ? ' WHERE ' . implode(' AND ', $conditions) : '';
        $stmt = $this->db->prepare("SELECT COUNT(*) FROM restaurants" . $where);
        foreach ($params as $key => $value) {
            $stmt->bindValue(':' . $key, $value);
        }
        $stmt->execute();
        return (int)$stmt->fetchColumn();
    }

    public function getById(int $id): ?Restaurant
    {
        $stmt = $this->db->prepare("SELECT * FROM restaurants WHERE id = ?");
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        return $row ? new Restaurant($row) : null;
    }

    public function create(Restaurant $restaurant): Restaurant
    {
        $stmt = $this->db->prepare("INSERT INTO restaurants (name, description, cuisine, location, contact, image_url) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute([$restaurant->name, $restaurant->description, $restaurant->cuisine, $restaurant->location, $restaurant->contact, $restaurant->image_url]);
        $restaurant->id = (int)$this->db->lastInsertId();
        return $restaurant;
    }

    public function update(Restaurant $restaurant): bool
    {
        $stmt = $this->db->prepare("UPDATE restaurants SET name = ?, description = ?, cuisine = ?, location = ?, contact = ?, image_url = ? WHERE id = ?");
        $stmt->execute([$restaurant->name, $restaurant->description, $restaurant->cuisine, $restaurant->location, $restaurant->contact, $restaurant->image_url, $restaurant->id]);
        return $stmt->rowCount() > 0;
    }

    public function delete(int $id): bool
    {
        $stmt = $this->db->prepare("DELETE FROM restaurants WHERE id = ?");
        $stmt->execute([$id]);
        return $stmt->rowCount() > 0;
    }
}
