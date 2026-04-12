<?php

namespace App\Controllers;

use App\Framework\Controller;
use App\Models\Reservation;
use App\Services\IReservationService;
use App\Services\ReservationService;

class ReservationController extends Controller
{
    private IReservationService $reservationService;
    private const RESERVATION_STATUSES = ['pending', 'confirmed', 'cancelled', 'completed'];

    public function __construct()
    {
        parent::__construct();
        $this->reservationService = new ReservationService();
    }

    public function getAll()
    {
        try {
            [$page, $perPage] = $this->getPagination();
            $currentUser = $this->getAuthenticatedUser();
            $filters = [
                'user_id' => ($currentUser->role ?? '') === 'admin' ? ($_GET['user_id'] ?? null) : (int)$currentUser->user_id,
                'restaurant_id' => $_GET['restaurant_id'] ?? null,
                'status' => $_GET['status'] ?? null,
            ];
            $reservations = $this->reservationService->getAll($filters, $page, $perPage);
            $total = $this->reservationService->countAll($filters);
            return $this->sendPaginatedResponse($reservations, $total, $page, $perPage);
        } catch (\Exception $e) {
            return $this->sendExceptionResponse($e);
        }
    }

    public function get($vars = [])
    {
        try {
            $currentUser = $this->getAuthenticatedUser();
            $reservation = $this->reservationService->getById((int)($vars['id'] ?? 0));
            if (!$reservation) {
                return $this->sendErrorResponse('Reservation not found', 404);
            }
            if (($currentUser->role ?? '') !== 'admin' && (int)$currentUser->user_id !== $reservation->user_id) {
                return $this->sendErrorResponse('Forbidden', 403);
            }
            return $this->sendSuccessResponse($reservation);
        } catch (\Exception $e) {
            return $this->sendExceptionResponse($e);
        }
    }

    public function create()
    {
        try {
            $currentUser = $this->getAuthenticatedUser();
            $reservation = $this->mapPostDataToClass(Reservation::class);
            if (!$reservation) {
                return $this->sendErrorResponse('Invalid JSON payload', 400);
            }

            $validationError = $this->firstValidationError([
                $this->validatePositiveInt($reservation->restaurant_id, 'restaurant_id'),
                $this->validatePositiveInt($reservation->timeslot_id, 'timeslot_id'),
                $this->validatePositiveInt($reservation->guests, 'guests'),
                $this->validateEnum($reservation->status, 'status', self::RESERVATION_STATUSES, false),
            ]);
            if ($validationError) {
                return $this->sendErrorResponse($validationError, 422);
            }
            $reservation->user_id = (int)$currentUser->user_id;
            return $this->sendSuccessResponse($this->reservationService->create($reservation), 201);
        } catch (\Exception $e) {
            return $this->sendExceptionResponse($e);
        }
    }

    private function fillReservationUpdateDefaults(Reservation $reservation, Reservation $existing, object $currentUser): void
    {
        $reservation->id = $existing->id;
        $reservation->user_id = ($currentUser->role ?? '') === 'admin' ? ($reservation->user_id ?: $existing->user_id) : $existing->user_id;
        if (!$reservation->restaurant_id) {
            $reservation->restaurant_id = $existing->restaurant_id;
        }
        if (!$reservation->timeslot_id) {
            $reservation->timeslot_id = $existing->timeslot_id;
        }
        if (!$reservation->guests) {
            $reservation->guests = $existing->guests;
        }
        if (empty($reservation->status)) {
            $reservation->status = $existing->status;
        }
    }

    private function validateReservationPayload(Reservation $reservation): ?string
    {
        return $this->firstValidationError([
            $this->validatePositiveInt($reservation->restaurant_id, 'restaurant_id'),
            $this->validatePositiveInt($reservation->timeslot_id, 'timeslot_id'),
            $this->validatePositiveInt($reservation->guests, 'guests'),
            $this->validateEnum($reservation->status, 'status', self::RESERVATION_STATUSES),
        ]);
    }

    public function update($vars = [])
    {
        try {
            $currentUser = $this->getAuthenticatedUser();
            $reservation = $this->mapPostDataToClass(Reservation::class);
            if (!$reservation) {
                return $this->sendErrorResponse('Invalid JSON payload', 400);
            }
            $existing = $this->reservationService->getById((int)($vars['id'] ?? 0));
            if (!$existing) {
                return $this->sendErrorResponse('Reservation not found', 404);
            }
            if (($currentUser->role ?? '') !== 'admin' && (int)$currentUser->user_id !== $existing->user_id) {
                return $this->sendErrorResponse('Forbidden', 403);
            }
            $this->fillReservationUpdateDefaults($reservation, $existing, $currentUser);
            $validationError = $this->validateReservationPayload($reservation);
            if ($validationError) {
                return $this->sendErrorResponse($validationError, 422);
            }

            $this->reservationService->update($reservation);
            return $this->sendSuccessResponse($this->reservationService->getById($reservation->id));
        } catch (\Exception $e) {
            return $this->sendExceptionResponse($e);
        }
    }

    public function delete($vars = [])
    {
        try {
            $currentUser = $this->getAuthenticatedUser();
            $existing = $this->reservationService->getById((int)($vars['id'] ?? 0));
            if (!$existing) {
                return $this->sendErrorResponse('Reservation not found', 404);
            }
            if (($currentUser->role ?? '') !== 'admin' && (int)$currentUser->user_id !== $existing->user_id) {
                return $this->sendErrorResponse('Forbidden', 403);
            }
            $this->reservationService->delete($existing->id);
            return $this->sendSuccessResponse(['deleted' => true]);
        } catch (\Exception $e) {
            return $this->sendExceptionResponse($e);
        }
    }
}
