<?php

namespace App\Controllers;

use App\Models\Restaurant;
use App\Services\IRestaurantService;
use App\Services\RestaurantService;
use App\Framework\Controller;

class RestaurantController extends Controller
{
    private IRestaurantService $restaurantService;

    public function __construct()
    {
        parent::__construct();
        $this->restaurantService = new RestaurantService();
    }

    public function getAll()
    {
        try {
            [$page, $perPage] = $this->getPagination();
            $filters = [
                'cuisine' => $_GET['cuisine'] ?? null,
                'location' => $_GET['location'] ?? null,
                'search' => $_GET['search'] ?? null,
            ];
            $restaurants = $this->restaurantService->getAll($filters, $page, $perPage);
            $total = $this->restaurantService->countAll($filters);
            return $this->sendPaginatedResponse($restaurants, $total, $page, $perPage);
        } catch (\Exception $e) {
            return $this->sendErrorResponse('Internal server error', 500);
        }
    }

    public function get($vars = [])
    {
        try {
            $id = (int)($vars['id'] ?? 0);
            $restaurant = $this->restaurantService->getById($id);
            
            if (!$restaurant) {
                return $this->sendErrorResponse('Restaurant not found', 404);
            }
            return $this->sendSuccessResponse($restaurant);
        } catch (\Exception $e) {
            return $this->sendErrorResponse('Internal server error', 500);
        }
    }

    public function create()
    {
        try {
            $this->requireAdmin();
            $restaurant = $this->mapPostDataToClass(Restaurant::class);
            if (!$restaurant) {
                return $this->sendErrorResponse('Invalid JSON payload', 400);
            }

            $restaurant->name = $this->sanitizeText($restaurant->name);
            $restaurant->description = $this->sanitizeText($restaurant->description);
            $restaurant->cuisine = $this->sanitizeText($restaurant->cuisine);
            $restaurant->location = $this->sanitizeText($restaurant->location);
            $restaurant->contact = $this->sanitizeText($restaurant->contact);
            $restaurant->image_url = $restaurant->image_url !== null ? trim($restaurant->image_url) : null;

            $validationError = $this->firstValidationError([
                $this->validateRequiredText($restaurant->name, 'name'),
                $this->validateRequiredText($restaurant->description, 'description', 1000),
                $this->validateRequiredText($restaurant->cuisine, 'cuisine'),
                $this->validateRequiredText($restaurant->location, 'location'),
                $this->validateRequiredText($restaurant->contact, 'contact'),
                $this->validateUrl($restaurant->image_url, 'image_url', false),
            ]);
            if ($validationError) {
                return $this->sendErrorResponse($validationError, 422);
            }
            $restaurant = $this->restaurantService->create($restaurant);
            return $this->sendSuccessResponse($restaurant, 201);
        } catch (\Exception $e) {
            if ($e->getMessage() === 'Forbidden' || $e->getMessage() === 'No token provided') {
                return $this->sendErrorResponse($e->getMessage() === 'Forbidden' ? 'Forbidden' : 'Unauthorized', $e->getMessage() === 'Forbidden' ? 403 : 401);
            }
            return $this->sendErrorResponse('Internal server error', 500);
        }
    }

    public function update($vars = [])
    {
        try {
            $this->requireAdmin();
            $restaurant = $this->mapPostDataToClass(Restaurant::class);
            if (!$restaurant) {
                return $this->sendErrorResponse('Invalid JSON payload', 400);
            }
            $id = (int)($vars['id'] ?? 0);
            $restaurant->id = $id;
            $restaurant->name = $this->sanitizeText($restaurant->name);
            $restaurant->description = $this->sanitizeText($restaurant->description);
            $restaurant->cuisine = $this->sanitizeText($restaurant->cuisine);
            $restaurant->location = $this->sanitizeText($restaurant->location);
            $restaurant->contact = $this->sanitizeText($restaurant->contact);
            $restaurant->image_url = $restaurant->image_url !== null ? trim($restaurant->image_url) : null;

            $validationError = $this->firstValidationError([
                $this->validateRequiredText($restaurant->name, 'name'),
                $this->validateRequiredText($restaurant->description, 'description', 1000),
                $this->validateRequiredText($restaurant->cuisine, 'cuisine'),
                $this->validateRequiredText($restaurant->location, 'location'),
                $this->validateRequiredText($restaurant->contact, 'contact'),
                $this->validateUrl($restaurant->image_url, 'image_url', false),
            ]);
            if ($validationError) {
                return $this->sendErrorResponse($validationError, 422);
            }
            $updated = $this->restaurantService->update($restaurant);
            if (!$updated) {
                return $this->sendErrorResponse('Restaurant not found', 404);
            }
            $freshRestaurant = $this->restaurantService->getById($id);
            return $this->sendSuccessResponse($freshRestaurant);
        } catch (\Exception $e) {
            if ($e->getMessage() === 'Forbidden' || $e->getMessage() === 'No token provided') {
                return $this->sendErrorResponse($e->getMessage() === 'Forbidden' ? 'Forbidden' : 'Unauthorized', $e->getMessage() === 'Forbidden' ? 403 : 401);
            }
            return $this->sendErrorResponse('Internal server error', 500);
        }
    }

    public function delete($vars = [])
    {
        try {
            $this->requireAdmin();
            $id = (int)($vars['id'] ?? 0);
            $deleted = $this->restaurantService->delete($id);
            if (!$deleted) {
                return $this->sendErrorResponse('Restaurant not found', 404);
            }
            return $this->sendSuccessResponse(['deleted' => true]);
        } catch (\Exception $e) {
            if ($e->getMessage() === 'Forbidden' || $e->getMessage() === 'No token provided') {
                return $this->sendErrorResponse($e->getMessage() === 'Forbidden' ? 'Forbidden' : 'Unauthorized', $e->getMessage() === 'Forbidden' ? 403 : 401);
            }
            return $this->sendErrorResponse('Internal server error', 500);
        }
    }
}
