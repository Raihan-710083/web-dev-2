<?php

namespace App\Repositories;

use App\Models\MenuItem;
use App\Utils\Database;
use PDO;

class MenuItemRepository implements IMenuItemRepository
{
    private PDO $db;

    public function __construct()
    {
        $this->db = Database::getConnection();
    }

    public function getAll(array $filters = [], int $page = 1, int $perPage = 10): array
    {
        $sql = "SELECT * FROM menu_items";
        $params = [];

        if (!empty($filters['menu_id'])) {
            $sql .= " WHERE menu_id = :menu_id";
            $params['menu_id'] = (int)$filters['menu_id'];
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

        $items = [];
        while ($row = $stmt->fetch()) {
            $items[] = new MenuItem($row);
        }
        return $items;
    }

    public function countAll(array $filters = []): int
    {
        $sql = "SELECT COUNT(*) FROM menu_items";
        $params = [];

        if (!empty($filters['menu_id'])) {
            $sql .= " WHERE menu_id = :menu_id";
            $params['menu_id'] = (int)$filters['menu_id'];
        }

        $stmt = $this->db->prepare($sql);
        foreach ($params as $key => $value) {
            $stmt->bindValue(':' . $key, $value, PDO::PARAM_INT);
        }
        $stmt->execute();

        return (int)$stmt->fetchColumn();
    }

    public function getById(int $id): ?MenuItem
    {
        $stmt = $this->db->prepare("SELECT * FROM menu_items WHERE id = ?");
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        return $row ? new MenuItem($row) : null;
    }

    public function create(MenuItem $menuItem): MenuItem
    {
        $stmt = $this->db->prepare("INSERT INTO menu_items (menu_id, name, description, price) VALUES (?, ?, ?, ?)");
        $stmt->execute([$menuItem->menu_id, $menuItem->name, $menuItem->description, $menuItem->price]);
        $menuItem->id = (int)$this->db->lastInsertId();
        return $menuItem;
    }

    public function update(MenuItem $menuItem): bool
    {
        $stmt = $this->db->prepare("UPDATE menu_items SET menu_id = ?, name = ?, description = ?, price = ? WHERE id = ?");
        $stmt->execute([$menuItem->menu_id, $menuItem->name, $menuItem->description, $menuItem->price, $menuItem->id]);
        return $stmt->rowCount() > 0;
    }

    public function delete(int $id): bool
    {
        $stmt = $this->db->prepare("DELETE FROM menu_items WHERE id = ?");
        $stmt->execute([$id]);
        return $stmt->rowCount() > 0;
    }
}
