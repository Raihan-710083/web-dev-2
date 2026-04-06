<?php

session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'httponly' => true,
    'samesite' => 'Lax',
]);
session_start();

/**
 * This is the central route handler of the application.
 * It uses FastRoute to map URLs to controller methods.
 * 
 * See the documentation for FastRoute for more information: https://github.com/nikic/FastRoute
 */

// CORS headers for localhost requests
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (preg_match('/^https?:\/\/(localhost|127\.0\.0\.1|::1)(:\d+)?$/', $origin)) {
    header('Access-Control-Allow-Origin: ' . $origin);
    // Specifies which HTTP methods are allowed when accessing the resource from the origin
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    // Specifies which HTTP headers can be used when making the actual request
    header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
    // Allows cookies and authentication credentials to be sent with cross-origin requests
    header('Access-Control-Allow-Credentials: true');
    // Specifies how long (in seconds) the browser can cache the preflight response (24 hours)
    header('Access-Control-Max-Age: 86400');
}

// Handle preflight OPTIONS requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require __DIR__ . '/../vendor/autoload.php';

use FastRoute\RouteCollector;
use function FastRoute\simpleDispatcher;

/**
 * Define the routes for the application.
 */
$dispatcher = simpleDispatcher(function (RouteCollector $r) {
    // User routes
    $r->addRoute('POST', '/register', ['App\Controllers\UserController', 'register']);
    $r->addRoute('POST', '/login', ['App\Controllers\UserController', 'login']);
    $r->addRoute('POST', '/logout', ['App\Controllers\UserController', 'logout']);
    $r->addRoute('GET', '/profile', ['App\Controllers\UserController', 'getProfile']);

    // Restaurant routes
    $r->addRoute('GET', '/restaurants', ['App\Controllers\RestaurantController', 'getAll']);
    $r->addRoute('GET', '/restaurants/{id}', ['App\Controllers\RestaurantController', 'get']);
    $r->addRoute('POST', '/restaurants', ['App\Controllers\RestaurantController', 'create']);
    $r->addRoute('PUT', '/restaurants/{id}', ['App\Controllers\RestaurantController', 'update']);
    $r->addRoute('DELETE', '/restaurants/{id}', ['App\Controllers\RestaurantController', 'delete']);

    // Menu routes
    $r->addRoute('GET', '/menus', ['App\Controllers\MenuController', 'getAll']);
    $r->addRoute('GET', '/menus/{id}', ['App\Controllers\MenuController', 'get']);
    $r->addRoute('POST', '/menus', ['App\Controllers\MenuController', 'create']);
    $r->addRoute('PUT', '/menus/{id}', ['App\Controllers\MenuController', 'update']);
    $r->addRoute('DELETE', '/menus/{id}', ['App\Controllers\MenuController', 'delete']);

    // Menu item routes
    $r->addRoute('GET', '/menu-items', ['App\Controllers\MenuItemController', 'getAll']);
    $r->addRoute('GET', '/menu-items/{id}', ['App\Controllers\MenuItemController', 'get']);
    $r->addRoute('POST', '/menu-items', ['App\Controllers\MenuItemController', 'create']);
    $r->addRoute('PUT', '/menu-items/{id}', ['App\Controllers\MenuItemController', 'update']);
    $r->addRoute('DELETE', '/menu-items/{id}', ['App\Controllers\MenuItemController', 'delete']);

    // Timeslot routes
    $r->addRoute('GET', '/timeslots', ['App\Controllers\TimeslotController', 'getAll']);
    $r->addRoute('GET', '/timeslots/{id}', ['App\Controllers\TimeslotController', 'get']);
    $r->addRoute('POST', '/timeslots', ['App\Controllers\TimeslotController', 'create']);
    $r->addRoute('PUT', '/timeslots/{id}', ['App\Controllers\TimeslotController', 'update']);
    $r->addRoute('DELETE', '/timeslots/{id}', ['App\Controllers\TimeslotController', 'delete']);

    // Reservation routes
    $r->addRoute('GET', '/reservations', ['App\Controllers\ReservationController', 'getAll']);
    $r->addRoute('GET', '/reservations/{id}', ['App\Controllers\ReservationController', 'get']);
    $r->addRoute('POST', '/reservations', ['App\Controllers\ReservationController', 'create']);
    $r->addRoute('PUT', '/reservations/{id}', ['App\Controllers\ReservationController', 'update']);
    $r->addRoute('DELETE', '/reservations/{id}', ['App\Controllers\ReservationController', 'delete']);

    // Article routes (legacy)
    $r->addRoute('GET', '/articles', ['App\Controllers\ArticleController', 'getAll']);
    $r->addRoute('GET', '/articles/{id}', ['App\Controllers\ArticleController', 'get']);
    $r->addRoute('POST', '/articles', ['App\Controllers\ArticleController', 'create']);
    $r->addRoute('PUT', '/articles/{id}', ['App\Controllers\ArticleController', 'update']);
    $r->addRoute('DELETE', '/articles/{id}', ['App\Controllers\ArticleController', 'delete']);
});


/**
 * Get the request method and URI from the server variables and invoke the dispatcher.
 */
$httpMethod = $_SERVER['REQUEST_METHOD'];
$uri = strtok($_SERVER['REQUEST_URI'], '?');
$routeInfo = $dispatcher->dispatch($httpMethod, $uri);

/**
 * Switch on the dispatcher result and call the appropriate controller method if found.
 */
switch ($routeInfo[0]) {
    // Handle not found routes
    case FastRoute\Dispatcher::NOT_FOUND:
        header('Content-Type: application/json; charset=utf-8');
        http_response_code(404);
        echo json_encode(['error' => 'Not Found'], JSON_PRETTY_PRINT);
        break;
    // Handle routes that were invoked with the wrong HTTP method
    case FastRoute\Dispatcher::METHOD_NOT_ALLOWED:
        header('Content-Type: application/json; charset=utf-8');
        http_response_code(405);
        echo json_encode(['error' => 'Method Not Allowed'], JSON_PRETTY_PRINT);
        break;
    // Handle found routes
    case FastRoute\Dispatcher::FOUND:
        $class = $routeInfo[1][0];
        $method = $routeInfo[1][1];
        $controller = new $class();
        $vars = $routeInfo[2];
        $controller->$method($vars);
        break;
}
