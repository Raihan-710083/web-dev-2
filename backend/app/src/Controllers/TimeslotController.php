<?php

namespace App\Controllers;

use App\Framework\Controller;
use App\Models\Timeslot;
use App\Services\ITimeslotService;
use App\Services\TimeslotService;

class TimeslotController extends Controller
{
    private ITimeslotService $timeslotService;

    public function __construct()
    {
        parent::__construct();
        $this->timeslotService = new TimeslotService();
    }

    public function getAll()
    {
        try {
            [$page, $perPage] = $this->getPagination();
            $filters = [
                'restaurant_id' => $_GET['restaurant_id'] ?? null,
                'date' => $_GET['date'] ?? null,
            ];
            $timeslots = $this->timeslotService->getAll($filters, $page, $perPage);
            $total = $this->timeslotService->countAll($filters);
            return $this->sendPaginatedResponse($timeslots, $total, $page, $perPage);
        } catch (\Exception $e) {
            return $this->sendErrorResponse('Internal server error', 500);
        }
    }

    public function get($vars = [])
    {
        try {
            $timeslot = $this->timeslotService->getById((int)($vars['id'] ?? 0));
            if (!$timeslot) {
                return $this->sendErrorResponse('Timeslot not found', 404);
            }
            return $this->sendSuccessResponse($timeslot);
        } catch (\Exception $e) {
            return $this->sendErrorResponse('Internal server error', 500);
        }
    }

    public function create()
    {
        try {
            $this->requireAdmin();
            $timeslot = $this->mapPostDataToClass(Timeslot::class);
            if (!$timeslot) {
                return $this->sendErrorResponse('Invalid JSON payload', 400);
            }

            $validationError = $this->firstValidationError([
                $this->validatePositiveInt($timeslot->restaurant_id, 'restaurant_id'),
                $this->validateDateString($timeslot->date, 'date'),
                $this->validateTimeString($timeslot->time, 'time'),
                $this->validatePositiveInt($timeslot->available_slots, 'available_slots'),
            ]);
            if ($validationError) {
                return $this->sendErrorResponse($validationError, 422);
            }
            return $this->sendSuccessResponse($this->timeslotService->create($timeslot), 201);
        } catch (\Exception $e) {
            return $this->sendErrorResponse($e->getMessage() === 'Forbidden' ? 'Forbidden' : 'Unauthorized', $e->getMessage() === 'Forbidden' ? 403 : 401);
        }
    }

    public function update($vars = [])
    {
        try {
            $this->requireAdmin();
            $timeslot = $this->mapPostDataToClass(Timeslot::class);
            if (!$timeslot) {
                return $this->sendErrorResponse('Invalid JSON payload', 400);
            }
            $timeslot->id = (int)($vars['id'] ?? 0);

            $validationError = $this->firstValidationError([
                $this->validatePositiveInt($timeslot->restaurant_id, 'restaurant_id'),
                $this->validateDateString($timeslot->date, 'date'),
                $this->validateTimeString($timeslot->time, 'time'),
                $this->validatePositiveInt($timeslot->available_slots, 'available_slots'),
            ]);
            if ($validationError) {
                return $this->sendErrorResponse($validationError, 422);
            }

            if (!$this->timeslotService->update($timeslot)) {
                return $this->sendErrorResponse('Timeslot not found', 404);
            }
            return $this->sendSuccessResponse($this->timeslotService->getById($timeslot->id));
        } catch (\Exception $e) {
            return $this->sendErrorResponse($e->getMessage() === 'Forbidden' ? 'Forbidden' : 'Unauthorized', $e->getMessage() === 'Forbidden' ? 403 : 401);
        }
    }

    public function delete($vars = [])
    {
        try {
            $this->requireAdmin();
            if (!$this->timeslotService->delete((int)($vars['id'] ?? 0))) {
                return $this->sendErrorResponse('Timeslot not found', 404);
            }
            return $this->sendSuccessResponse(['deleted' => true]);
        } catch (\Exception $e) {
            return $this->sendErrorResponse($e->getMessage() === 'Forbidden' ? 'Forbidden' : 'Unauthorized', $e->getMessage() === 'Forbidden' ? 403 : 401);
        }
    }
}
