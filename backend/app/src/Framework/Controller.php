<?php

namespace App\Framework;

use Firebase\JWT\JWT;
use Firebase\JWT\Key;

class Controller
{
    protected string $jwtSecret;

    public function __construct()
    {
        $this->jwtSecret = getenv('JWT_SECRET') ?: 'restaurant-app-secret-key-at-least-32-characters-long';
    }

    protected function sendSuccessResponse($data = [], $code = 200)
    {
        header('Content-Type: application/json');
        http_response_code($code);
        echo json_encode($data, JSON_PRETTY_PRINT);
    }

    protected function sendErrorResponse($message, $code = 500)
    {
        header('Content-Type: application/json; charset=utf-8');
        http_response_code($code);
        echo json_encode(['error' => $message], JSON_PRETTY_PRINT);
    }

    /**
     * Maps POST data (JSON) to an instance of the specified class
     * 
     * @param string $className The fully qualified class name
     * @return object|null Returns an instance of the class or null if data is invalid
     */
    protected function mapPostDataToClass(string $className): ?object
    {
        $data = $this->getJsonInput();

        if (!is_array($data)) {
            return null;
        }

        $instance = new $className();
        
        foreach ($data as $key => $value) {
            if (property_exists($instance, $key)) {
                $instance->$key = $value;
            }
        }

        return $instance;
    }

    protected function getJsonInput(): ?array
    {
        $input = file_get_contents('php://input');
        if ($input === false || $input === '') {
            return [];
        }

        $data = json_decode($input, true);
        return is_array($data) ? $data : null;
    }

    protected function getPagination(): array
    {
        $page = max(1, (int)($_GET['page'] ?? 1));
        $perPage = min(100, max(1, (int)($_GET['per_page'] ?? 10)));

        return [$page, $perPage];
    }

    protected function sendPaginatedResponse(array $items, int $total, int $page, int $perPage): void
    {
        $this->sendSuccessResponse([
            'data' => $items,
            'meta' => [
                'page' => $page,
                'per_page' => $perPage,
                'total' => $total,
                'total_pages' => (int)ceil($total / $perPage),
            ],
        ]);
    }

    protected function getBearerToken(): string
    {
        $headers = function_exists('getallheaders') ? getallheaders() : [];
        $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? '';

        if (!preg_match('/Bearer\s+(.*)$/i', $authHeader, $matches)) {
            throw new \Exception('No token provided');
        }

        return $matches[1];
    }

    protected function getAuthenticatedUser(): object
    {
        try {
            $token = $this->getBearerToken();
            return JWT::decode($token, new Key($this->jwtSecret, 'HS256'));
        } catch (\Exception $jwtException) {
            if (!empty($_SESSION['user']) && is_array($_SESSION['user'])) {
                return (object)$_SESSION['user'];
            }

            throw $jwtException;
        }
    }

    protected function getAuthenticatedUserId(): int
    {
        return (int)$this->getAuthenticatedUser()->user_id;
    }

    protected function requireAdmin(): void
    {
        $user = $this->getAuthenticatedUser();
        if (($user->role ?? '') !== 'admin') {
            throw new \Exception('Forbidden');
        }
    }

    protected function sanitizeUser(object $user): array
    {
        return [
            'id' => $user->id ?? null,
            'name' => $user->name ?? '',
            'email' => $user->email ?? '',
            'role' => $user->role ?? 'user',
        ];
    }

    protected function persistAuthenticatedUser(object $user): void
    {
        $_SESSION['user'] = [
            'user_id' => (int)($user->id ?? 0),
            'id' => (int)($user->id ?? 0),
            'name' => (string)($user->name ?? ''),
            'email' => (string)($user->email ?? ''),
            'role' => (string)($user->role ?? 'user'),
        ];
    }

    protected function clearAuthenticatedUser(): void
    {
        unset($_SESSION['user']);
        if (session_status() === PHP_SESSION_ACTIVE) {
            session_regenerate_id(true);
        }
    }

    protected function sendExceptionResponse(\Exception $e, string $defaultMessage = 'Internal server error'): void
    {
        $message = $e->getMessage();

        if ($message === 'No token provided') {
            $this->sendErrorResponse('Unauthorized', 401);
            return;
        }

        if ($message === 'Forbidden') {
            $this->sendErrorResponse('Forbidden', 403);
            return;
        }

        $this->sendErrorResponse($defaultMessage, 500);
    }

    protected function sanitizeText(?string $value): string
    {
        $value = trim((string)$value);
        return preg_replace('/\s+/', ' ', strip_tags($value)) ?? '';
    }

    protected function validateRequiredText(?string $value, string $field, int $maxLength = 255): ?string
    {
        $value = $this->sanitizeText($value);
        if ($value === '') {
            return sprintf('%s is required', $field);
        }

        if (mb_strlen($value) > $maxLength) {
            return sprintf('%s must be at most %d characters', $field, $maxLength);
        }

        return null;
    }

    protected function validateOptionalText(?string $value, string $field, int $maxLength = 255): ?string
    {
        $value = $this->sanitizeText($value);
        if ($value === '') {
            return null;
        }

        if (mb_strlen($value) > $maxLength) {
            return sprintf('%s must be at most %d characters', $field, $maxLength);
        }

        return null;
    }

    protected function validateEmail(?string $value): ?string
    {
        $value = trim((string)$value);
        if ($value === '') {
            return 'email is required';
        }

        if (!filter_var($value, FILTER_VALIDATE_EMAIL)) {
            return 'email must be a valid email address';
        }

        return null;
    }

    protected function validatePassword(?string $value, bool $required = true): ?string
    {
        $value = (string)$value;
        if ($value === '') {
            return $required ? 'password is required' : null;
        }

        if (strlen($value) < 8) {
            return 'password must be at least 8 characters';
        }

        return null;
    }

    protected function validatePositiveInt($value, string $field, int $min = 1): ?string
    {
        if (filter_var($value, FILTER_VALIDATE_INT) === false || (int)$value < $min) {
            return sprintf('%s must be an integer of at least %d', $field, $min);
        }

        return null;
    }

    protected function validateDateString(?string $value, string $field): ?string
    {
        $value = trim((string)$value);
        if ($value === '') {
            return sprintf('%s is required', $field);
        }

        $date = \DateTime::createFromFormat('Y-m-d', $value);
        if (!$date || $date->format('Y-m-d') !== $value) {
            return sprintf('%s must use YYYY-MM-DD format', $field);
        }

        return null;
    }

    protected function validateTimeString(?string $value, string $field): ?string
    {
        $value = trim((string)$value);
        if ($value === '') {
            return sprintf('%s is required', $field);
        }

        $formats = ['H:i', 'H:i:s'];
        foreach ($formats as $format) {
            $time = \DateTime::createFromFormat($format, $value);
            if ($time && $time->format($format) === $value) {
                return null;
            }
        }

        return sprintf('%s must use HH:MM or HH:MM:SS format', $field);
    }

    protected function validateUrl(?string $value, string $field, bool $required = false): ?string
    {
        $value = trim((string)$value);
        if ($value === '') {
            return $required ? sprintf('%s is required', $field) : null;
        }

        if (!filter_var($value, FILTER_VALIDATE_URL)) {
            return sprintf('%s must be a valid URL', $field);
        }

        return null;
    }

    protected function validateEnum(?string $value, string $field, array $allowedValues, bool $required = true): ?string
    {
        $value = trim((string)$value);
        if ($value === '') {
            return $required ? sprintf('%s is required', $field) : null;
        }

        if (!in_array($value, $allowedValues, true)) {
            return sprintf('%s must be one of: %s', $field, implode(', ', $allowedValues));
        }

        return null;
    }

    protected function firstValidationError(array $errors): ?string
    {
        foreach ($errors as $error) {
            if ($error !== null) {
                return $error;
            }
        }

        return null;
    }
}
