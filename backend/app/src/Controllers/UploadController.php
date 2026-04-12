<?php

namespace App\Controllers;

use App\Framework\Controller;

class UploadController extends Controller
{
    private const MAX_IMAGE_BYTES = 5242880;

    private function getImageFile(): ?array
    {
        if (!isset($_FILES['image'])) {
            $this->sendErrorResponse('No image file was uploaded.', 400);
            return null;
        }

        $file = $_FILES['image'];

        if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
            $this->sendErrorResponse('Image upload failed.', 400);
            return null;
        }

        if (($file['size'] ?? 0) > self::MAX_IMAGE_BYTES) {
            $this->sendErrorResponse('Image must be 5MB or smaller.', 422);
            return null;
        }

        return $file;
    }

    private function getImageExtension(string $tmpPath): ?string
    {
        $mimeType = mime_content_type($tmpPath) ?: '';
        $allowedTypes = [
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'image/webp' => 'webp',
            'image/gif' => 'gif',
        ];

        if (!isset($allowedTypes[$mimeType])) {
            $this->sendErrorResponse('Only JPG, PNG, WEBP, or GIF images are allowed.', 422);
            return null;
        }

        return $allowedTypes[$mimeType];
    }

    private function getUploadDirectory(): string
    {
        $uploadDirectory = dirname(__DIR__, 2) . '/public/uploads/restaurants';
        if (!is_dir($uploadDirectory) && !mkdir($uploadDirectory, 0775, true) && !is_dir($uploadDirectory)) {
            throw new \RuntimeException('Could not create upload directory.');
        }

        return $uploadDirectory;
    }

    private function buildImageUrl(string $filename): string
    {
        $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
        $host = $_SERVER['HTTP_HOST'] ?? 'localhost';
        return sprintf('%s://%s/uploads/restaurants/%s', $scheme, $host, $filename);
    }

    public function uploadRestaurantImage(): void
    {
        try {
            $this->requireAdmin();

            $file = $this->getImageFile();
            if (!$file) {
                return;
            }

            $tmpPath = $file['tmp_name'] ?? '';
            $extension = $this->getImageExtension($tmpPath);
            if (!$extension) {
                return;
            }

            $filename = sprintf('restaurant-%s.%s', bin2hex(random_bytes(8)), $extension);
            $destinationPath = $this->getUploadDirectory() . '/' . $filename;

            if (!move_uploaded_file($tmpPath, $destinationPath)) {
                $this->sendErrorResponse('Could not store uploaded image.', 500);
                return;
            }

            $this->sendSuccessResponse([
                'url' => $this->buildImageUrl($filename),
                'filename' => $filename,
            ], 201);
        } catch (\Exception $e) {
            $this->sendExceptionResponse($e);
        }
    }
}
