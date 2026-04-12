<?php

session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'httponly' => true,
    'samesite' => 'Lax',
]);
session_start();

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (preg_match('/^https?:\/\/(localhost|127\.0\.0\.1|::1)(:\d+)?$/', $origin)) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
    header('Access-Control-Allow-Credentials: true');
    header('Access-Control-Max-Age: 86400');
}

// Let the browser finish the CORS preflight without touching the router.
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require __DIR__ . '/../vendor/autoload.php';

use FastRoute\RouteCollector;
use function FastRoute\simpleDispatcher;

$dispatcher = simpleDispatcher(function (RouteCollector $r) {
    $r->addRoute('POST', '/register', ['App\Controllers\UserController', 'register']);
    $r->addRoute('POST', '/login', ['App\Controllers\UserController', 'login']);
    $r->addRoute('POST', '/logout', ['App\Controllers\UserController', 'logout']);
    $r->addRoute('GET', '/users', ['App\Controllers\UserController', 'getAll']);
    $r->addRoute('GET', '/profile', ['App\Controllers\UserController', 'getProfile']);

    $r->addRoute('GET', '/restaurants', ['App\Controllers\RestaurantController', 'getAll']);
    $r->addRoute('GET', '/restaurants/{id}', ['App\Controllers\RestaurantController', 'get']);
    $r->addRoute('POST', '/restaurants', ['App\Controllers\RestaurantController', 'create']);
    $r->addRoute('PUT', '/restaurants/{id}', ['App\Controllers\RestaurantController', 'update']);
    $r->addRoute('DELETE', '/restaurants/{id}', ['App\Controllers\RestaurantController', 'delete']);
    $r->addRoute('POST', '/uploads/restaurant-image', ['App\Controllers\UploadController', 'uploadRestaurantImage']);

    $r->addRoute('GET', '/menus', ['App\Controllers\MenuController', 'getAll']);
    $r->addRoute('GET', '/menus/{id}', ['App\Controllers\MenuController', 'get']);
    $r->addRoute('POST', '/menus', ['App\Controllers\MenuController', 'create']);
    $r->addRoute('PUT', '/menus/{id}', ['App\Controllers\MenuController', 'update']);
    $r->addRoute('DELETE', '/menus/{id}', ['App\Controllers\MenuController', 'delete']);

    $r->addRoute('GET', '/menu-items', ['App\Controllers\MenuItemController', 'getAll']);
    $r->addRoute('GET', '/menu-items/{id}', ['App\Controllers\MenuItemController', 'get']);
    $r->addRoute('POST', '/menu-items', ['App\Controllers\MenuItemController', 'create']);
    $r->addRoute('PUT', '/menu-items/{id}', ['App\Controllers\MenuItemController', 'update']);
    $r->addRoute('DELETE', '/menu-items/{id}', ['App\Controllers\MenuItemController', 'delete']);

    $r->addRoute('GET', '/timeslots', ['App\Controllers\TimeslotController', 'getAll']);
    $r->addRoute('GET', '/timeslots/{id}', ['App\Controllers\TimeslotController', 'get']);
    $r->addRoute('POST', '/timeslots', ['App\Controllers\TimeslotController', 'create']);
    $r->addRoute('PUT', '/timeslots/{id}', ['App\Controllers\TimeslotController', 'update']);
    $r->addRoute('DELETE', '/timeslots/{id}', ['App\Controllers\TimeslotController', 'delete']);

    $r->addRoute('GET', '/reservations', ['App\Controllers\ReservationController', 'getAll']);
    $r->addRoute('GET', '/reservations/{id}', ['App\Controllers\ReservationController', 'get']);
    $r->addRoute('POST', '/reservations', ['App\Controllers\ReservationController', 'create']);
    $r->addRoute('PUT', '/reservations/{id}', ['App\Controllers\ReservationController', 'update']);
    $r->addRoute('DELETE', '/reservations/{id}', ['App\Controllers\ReservationController', 'delete']);

});
$httpMethod = $_SERVER['REQUEST_METHOD'];
$uri = strtok($_SERVER['REQUEST_URI'], '?');
$routeInfo = $dispatcher->dispatch($httpMethod, $uri);

switch ($routeInfo[0]) {
    case FastRoute\Dispatcher::NOT_FOUND:
        header('Content-Type: application/json; charset=utf-8');
        http_response_code(404);
        echo json_encode(['error' => 'Not Found'], JSON_PRETTY_PRINT);
        break;
    case FastRoute\Dispatcher::METHOD_NOT_ALLOWED:
        header('Content-Type: application/json; charset=utf-8');
        http_response_code(405);
        echo json_encode(['error' => 'Method Not Allowed'], JSON_PRETTY_PRINT);
        break;
    case FastRoute\Dispatcher::FOUND:
        // FastRoute gives us [ControllerClass, methodName] for the matched route.
        $class = $routeInfo[1][0];
        $method = $routeInfo[1][1];
        $controller = new $class();
        $vars = $routeInfo[2];
        $controller->$method($vars);
        break;
}
