<?php

namespace App\Controllers;

use App\Models\User;
use App\Services\IUserService;
use App\Services\UserService;
use App\Framework\Controller;
use Firebase\JWT\JWT;

class UserController extends Controller
{
    private IUserService $userService;

    public function __construct()
    {
        parent::__construct();
        $this->userService = new UserService();
    }

    public function getAll()
    {
        try {
            $this->requireAdmin();
            [$page, $perPage] = $this->getPagination();
            $users = $this->userService->getAll();
            $total = count($users);
            $offset = ($page - 1) * $perPage;
            $rows = array_slice($users, $offset, $perPage);

            return $this->sendPaginatedResponse(
                array_map(fn (User $user) => $this->sanitizeUser($user), $rows),
                $total,
                $page,
                $perPage
            );
        } catch (\Exception $e) {
            if ($e->getMessage() === 'Forbidden' || $e->getMessage() === 'No token provided') {
                return $this->sendErrorResponse($e->getMessage() === 'Forbidden' ? 'Forbidden' : 'Unauthorized', $e->getMessage() === 'Forbidden' ? 403 : 401);
            }

            return $this->sendErrorResponse('Internal server error', 500);
        }
    }

    public function register()
    {
        try {
            $user = $this->mapPostDataToClass(User::class);
            if (!$user) {
                return $this->sendErrorResponse('Invalid JSON payload', 400);
            }

            $user->name = $this->sanitizeText($user->name);
            $user->email = trim($user->email);
            $user->role = 'user';

            $validationError = $this->firstValidationError([
                $this->validateRequiredText($user->name, 'name'),
                $this->validateEmail($user->email),
                $this->validatePassword($user->password),
            ]);
            if ($validationError) {
                return $this->sendErrorResponse($validationError, 422);
            }

            $existing = $this->userService->getByEmail($user->email);
            if ($existing) {
                return $this->sendErrorResponse('Email already exists', 400);
            }

            $user = $this->userService->create($user);
            $token = $this->generateToken($user);
            $this->persistAuthenticatedUser($user);
            return $this->sendSuccessResponse(['user' => $this->sanitizeUser($user), 'token' => $token], 201);
        } catch (\Exception $e) {
            return $this->sendErrorResponse('Internal server error', 500);
        }
    }

    public function login()
    {
        try {
            $data = $this->getJsonInput();
            if (!is_array($data)) {
                return $this->sendErrorResponse('Invalid JSON payload', 400);
            }

            $email = trim((string)($data['email'] ?? ''));
            $password = $data['password'] ?? '';

            $validationError = $this->firstValidationError([
                $this->validateEmail($email),
                $this->validatePassword($password),
            ]);
            if ($validationError) {
                return $this->sendErrorResponse($validationError, 422);
            }

            $user = $this->userService->getByEmail($email);
            if (!$user || !password_verify($password, $user->password)) {
                return $this->sendErrorResponse('Invalid credentials', 401);
            }

            $token = $this->generateToken($user);
            $this->persistAuthenticatedUser($user);
            return $this->sendSuccessResponse(['user' => $this->sanitizeUser($user), 'token' => $token]);
        } catch (\Exception $e) {
            return $this->sendErrorResponse('Internal server error', 500);
        }
    }

    public function logout()
    {
        $this->clearAuthenticatedUser();
        return $this->sendSuccessResponse(['logged_out' => true]);
    }

    private function generateToken(User $user): string
    {
        $payload = [
            'iss' => 'restaurant-app',
            'iat' => time(),
            'exp' => time() + 3600, // 1 hour
            'user_id' => $user->id,
            'role' => $user->role
        ];
        return JWT::encode($payload, $this->jwtSecret, 'HS256');
    }

    public function getProfile()
    {
        try {
            $userId = $this->getAuthenticatedUserId();
            $user = $this->userService->getById($userId);
            if (!$user) {
                return $this->sendErrorResponse('User not found', 404);
            }
            return $this->sendSuccessResponse($this->sanitizeUser($user));
        } catch (\Exception $e) {
            return $this->sendErrorResponse('Unauthorized', 401);
        }
    }
}
