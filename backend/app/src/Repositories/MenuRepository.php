<?php

namespace App\Repositories;

use App\Models\Menu;
use App\Utils\Database;
use PDO;

class MenuRepository implements IMenuRepository
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function getAll(array $filters = [], int $page = 1, int $perPage = 10): array
    {
        $sql = "SELECT * FROM menus";
        $params = [];

        if (!empty($filters['restaurant_id'])) {
            $sql .= " WHERE restaurant_id = :restaurant_id";
            $params['restaurant_id'] = (int)$filters['restaurant_id'];
        }

        $sql .= " ORDER BY id DESC";
        $offset = ($page - 1) * $perPage;
        $sql .= " LIMIT :limit OFFSET :offset";
        $stmt = $this->db->prepare($sql);
        foreach ($params as $key => $value) {
            $stmt->bindValue(':' . $key, $value, PDO::PARAM_INT);
        }
        $stmt->bindValue(':limit', $perPage, PDO::PARAM_INT);
        $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
        $stmt->execute();

        $menus = [];
        while ($row = $stmt->fetch()) {
            $menus[] = new Menu($row);
        }
        return $menus;
    }

    public function countAll(array $filters = []): int
    {
        $sql = "SELECT COUNT(*) FROM menus";
        $params = [];

        if (!empty($filters['restaurant_id'])) {
            $sql .= " WHERE restaurant_id = :restaurant_id";
            $params['restaurant_id'] = (int)$filters['restaurant_id'];
        }

        $stmt = $this->db->prepare($sql);
        foreach ($params as $key => $value) {
            $stmt->bindValue(':' . $key, $value, PDO::PARAM_INT);
        }
        $stmt->execute();

        return (int)$stmt->fetchColumn();
    }

    public function getById(int $id): ?Menu
    {
        $stmt = $this->db->prepare("SELECT * FROM menus WHERE id = ?");
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        return $row ? new Menu($row) : null;
    }

    public function create(Menu $menu): Menu
    {
        $stmt = $this->db->prepare("INSERT INTO menus (restaurant_id, name) VALUES (?, ?)");
        $stmt->execute([$menu->restaurant_id, $menu->name]);
        $menu->id = (int)$this->db->lastInsertId();
        return $menu;
    }

    public function update(Menu $menu): bool
    {
        $stmt = $this->db->prepare("UPDATE menus SET restaurant_id = ?, name = ? WHERE id = ?");
        $stmt->execute([$menu->restaurant_id, $menu->name, $menu->id]);
        return $stmt->rowCount() > 0;
    }

    public function delete(int $id): bool
    {
        $stmt = $this->db->prepare("DELETE FROM menus WHERE id = ?");
        $stmt->execute([$id]);
        return $stmt->rowCount() > 0;
    }
}
