<?php

namespace App\Controllers;

use App\Framework\Controller;

class UploadController extends Controller
{
    public function uploadRestaurantImage(): void
    {
        try {
            $this->requireAdmin();

            if (!isset($_FILES['image'])) {
                $this->sendErrorResponse('No image file was uploaded.', 400);
                return;
            }

            $file = $_FILES['image'];

            if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
                $this->sendErrorResponse('Image upload failed.', 400);
                return;
            }

            if (($file['size'] ?? 0) > 5 * 1024 * 1024) {
                $this->sendErrorResponse('Image must be 5MB or smaller.', 422);
                return;
            }

            $tmpPath = $file['tmp_name'] ?? '';
            $mimeType = mime_content_type($tmpPath) ?: '';
            $allowedTypes = [
                'image/jpeg' => 'jpg',
                'image/png' => 'png',
                'image/webp' => 'webp',
                'image/gif' => 'gif',
            ];

            if (!isset($allowedTypes[$mimeType])) {
                $this->sendErrorResponse('Only JPG, PNG, WEBP, or GIF images are allowed.', 422);
                return;
            }

            $uploadDirectory = dirname(__DIR__, 2) . '/public/uploads/restaurants';
            if (!is_dir($uploadDirectory) && !mkdir($uploadDirectory, 0775, true) && !is_dir($uploadDirectory)) {
                throw new \RuntimeException('Could not create upload directory.');
            }

            $filename = sprintf('restaurant-%s.%s', bin2hex(random_bytes(8)), $allowedTypes[$mimeType]);
            $destinationPath = $uploadDirectory . '/' . $filename;

            if (!move_uploaded_file($tmpPath, $destinationPath)) {
                $this->sendErrorResponse('Could not store uploaded image.', 500);
                return;
            }

            $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
            $host = $_SERVER['HTTP_HOST'] ?? 'localhost';
            $imageUrl = sprintf('%s://%s/uploads/restaurants/%s', $scheme, $host, $filename);

            $this->sendSuccessResponse([
                'url' => $imageUrl,
                'filename' => $filename,
            ], 201);
        } catch (\Exception $e) {
            $this->sendExceptionResponse($e);
        }
    }
}
