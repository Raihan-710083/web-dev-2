<?php

namespace App\Controllers;

use App\Framework\Controller;
use App\Models\Menu;
use App\Services\IMenuService;
use App\Services\MenuService;

class MenuController extends Controller
{
    private IMenuService $menuService;

    public function __construct()
    {
        parent::__construct();
        $this->menuService = new MenuService();
    }

    public function getAll()
    {
        try {
            [$page, $perPage] = $this->getPagination();
            $filters = [
                'restaurant_id' => $_GET['restaurant_id'] ?? null,
            ];

            $menus = $this->menuService->getAll($filters, $page, $perPage);
            $total = $this->menuService->countAll($filters);

            return $this->sendPaginatedResponse($menus, $total, $page, $perPage);
        } catch (\Exception $e) {
            return $this->sendErrorResponse('Internal server error', 500);
        }
    }

    public function get($vars = [])
    {
        try {
            $menu = $this->menuService->getById((int)($vars['id'] ?? 0));
            if (!$menu) {
                return $this->sendErrorResponse('Menu not found', 404);
            }
            return $this->sendSuccessResponse($menu);
        } catch (\Exception $e) {
            return $this->sendErrorResponse('Internal server error', 500);
        }
    }

    public function create()
    {
        try {
            $this->requireAdmin();
            $menu = $this->mapPostDataToClass(Menu::class);
            if (!$menu) {
                return $this->sendErrorResponse('Invalid JSON payload', 400);
            }

            $menu->name = $this->sanitizeText($menu->name);
            $validationError = $this->firstValidationError([
                $this->validatePositiveInt($menu->restaurant_id, 'restaurant_id'),
                $this->validateRequiredText($menu->name, 'name'),
            ]);
            if ($validationError) {
                return $this->sendErrorResponse($validationError, 422);
            }
            return $this->sendSuccessResponse($this->menuService->create($menu), 201);
        } catch (\Exception $e) {
            return $this->sendExceptionResponse($e);
        }
    }

    public function update($vars = [])
    {
        try {
            $this->requireAdmin();
            $menu = $this->mapPostDataToClass(Menu::class);
            if (!$menu) {
                return $this->sendErrorResponse('Invalid JSON payload', 400);
            }
            $menu->id = (int)($vars['id'] ?? 0);
            $menu->name = $this->sanitizeText($menu->name);

            $validationError = $this->firstValidationError([
                $this->validatePositiveInt($menu->restaurant_id, 'restaurant_id'),
                $this->validateRequiredText($menu->name, 'name'),
            ]);
            if ($validationError) {
                return $this->sendErrorResponse($validationError, 422);
            }

            if (!$this->menuService->update($menu)) {
                return $this->sendErrorResponse('Menu not found', 404);
            }
            return $this->sendSuccessResponse($this->menuService->getById($menu->id));
        } catch (\Exception $e) {
            return $this->sendExceptionResponse($e);
        }
    }

    public function delete($vars = [])
    {
        try {
            $this->requireAdmin();
            if (!$this->menuService->delete((int)($vars['id'] ?? 0))) {
                return $this->sendErrorResponse('Menu not found', 404);
            }
            return $this->sendSuccessResponse(['deleted' => true]);
        } catch (\Exception $e) {
            return $this->sendExceptionResponse($e);
        }
    }
}
