<?php

namespace App\Controllers;

use App\Framework\Controller;
use App\Models\MenuItem;
use App\Services\IMenuItemService;
use App\Services\MenuItemService;

class MenuItemController extends Controller
{
    private IMenuItemService $menuItemService;

    public function __construct()
    {
        parent::__construct();
        $this->menuItemService = new MenuItemService();
    }

    public function getAll()
    {
        try {
            [$page, $perPage] = $this->getPagination();
            $filters = [
                'menu_id' => $_GET['menu_id'] ?? null,
            ];

            $items = $this->menuItemService->getAll($filters, $page, $perPage);
            $total = $this->menuItemService->countAll($filters);

            return $this->sendPaginatedResponse($items, $total, $page, $perPage);
        } catch (\Exception $e) {
            return $this->sendErrorResponse('Internal server error', 500);
        }
    }

    public function get($vars = [])
    {
        try {
            $menuItem = $this->menuItemService->getById((int)($vars['id'] ?? 0));
            if (!$menuItem) {
                return $this->sendErrorResponse('Menu item not found', 404);
            }
            return $this->sendSuccessResponse($menuItem);
        } catch (\Exception $e) {
            return $this->sendErrorResponse('Internal server error', 500);
        }
    }

    public function create()
    {
        try {
            $this->requireAdmin();
            $menuItem = $this->mapPostDataToClass(MenuItem::class);
            if (!$menuItem) {
                return $this->sendErrorResponse('Invalid JSON payload', 400);
            }

            $menuItem->name = $this->sanitizeText($menuItem->name);
            $menuItem->description = $this->sanitizeText($menuItem->description);

            $validationError = $this->firstValidationError([
                $this->validatePositiveInt($menuItem->menu_id, 'menu_id'),
                $this->validateRequiredText($menuItem->name, 'name'),
                $this->validateRequiredText($menuItem->description, 'description', 1000),
                $this->validatePositiveInt((int)round($menuItem->price * 100), 'price_in_cents'),
            ]);
            if ($validationError) {
                return $this->sendErrorResponse($validationError === 'price_in_cents must be an integer of at least 1' ? 'price must be greater than 0' : $validationError, 422);
            }
            return $this->sendSuccessResponse($this->menuItemService->create($menuItem), 201);
        } catch (\Exception $e) {
            return $this->sendExceptionResponse($e);
        }
    }

    public function update($vars = [])
    {
        try {
            $this->requireAdmin();
            $menuItem = $this->mapPostDataToClass(MenuItem::class);
            if (!$menuItem) {
                return $this->sendErrorResponse('Invalid JSON payload', 400);
            }
            $menuItem->id = (int)($vars['id'] ?? 0);
            $menuItem->name = $this->sanitizeText($menuItem->name);
            $menuItem->description = $this->sanitizeText($menuItem->description);

            $validationError = $this->firstValidationError([
                $this->validatePositiveInt($menuItem->menu_id, 'menu_id'),
                $this->validateRequiredText($menuItem->name, 'name'),
                $this->validateRequiredText($menuItem->description, 'description', 1000),
                $this->validatePositiveInt((int)round($menuItem->price * 100), 'price_in_cents'),
            ]);
            if ($validationError) {
                return $this->sendErrorResponse($validationError === 'price_in_cents must be an integer of at least 1' ? 'price must be greater than 0' : $validationError, 422);
            }

            if (!$this->menuItemService->update($menuItem)) {
                return $this->sendErrorResponse('Menu item not found', 404);
            }
            return $this->sendSuccessResponse($this->menuItemService->getById($menuItem->id));
        } catch (\Exception $e) {
            return $this->sendExceptionResponse($e);
        }
    }

    public function delete($vars = [])
    {
        try {
            $this->requireAdmin();
            if (!$this->menuItemService->delete((int)($vars['id'] ?? 0))) {
                return $this->sendErrorResponse('Menu item not found', 404);
            }
            return $this->sendSuccessResponse(['deleted' => true]);
        } catch (\Exception $e) {
            return $this->sendExceptionResponse($e);
        }
    }
}
