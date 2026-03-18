<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

// Create boards directory if needed
if (!file_exists('boards')) {
    mkdir('boards', 0777, true);
}

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

switch ($method) {
    case 'GET':
        if ($action === 'list') {
            // List all boards
            $boards = glob('boards/*.json');
            $result = [];
            foreach ($boards as $board) {
                $result[] = [
                    'filename' => basename($board),
                    'name' => pathinfo($board, PATHINFO_FILENAME),
                    'modified' => filemtime($board),
                    'noteCount' => count(json_decode(file_get_contents($board), true) ?? [])
                ];
            }
            echo json_encode(['success' => true, 'boards' => $result]);
        } 
        elseif ($action === 'load' && isset($_GET['board'])) {
            // Load specific board
            $board = 'boards/' . basename($_GET['board']); // Prevent directory traversal
            if (file_exists($board)) {
                $content = file_get_contents($board);
                echo $content;
            } else {
                echo json_encode(['success' => false, 'error' => 'Board not found']);
            }
        }
        break;

    case 'POST':
        if ($action === 'create') {
            // Create new board
            $data = json_decode(file_get_contents('php://input'), true);
            $name = preg_replace('/[^a-zA-Z0-9_-]/', '', $data['name'] ?? 'untitled');
            $filename = 'boards/' . $name . '_' . time() . '.json';
            
            $initialData = [
                ['id' => uniqid(), 'blocks' => [
                    ['type' => 'text', 'value' => '🎯 Welcome to your new project!'],
                    ['type' => 'task', 'value' => 'Add your first task'],
                    ['type' => 'task', 'value' => 'Drag me around'],
                    ['type' => 'text', 'value' => 'Double-click text to edit']
                ]]
            ];
            
            file_put_contents($filename, json_encode($initialData, JSON_PRETTY_PRINT));
            echo json_encode(['success' => true, 'filename' => basename($filename)]);
        }
        elseif ($action === 'import') {
            // Import board from JSON
            if (isset($_FILES['board'])) {
                $file = $_FILES['board'];
                $content = file_get_contents($file['tmp_name']);
                
                // Validate JSON
                $data = json_decode($content, true);
                if ($data === null) {
                    echo json_encode(['success' => false, 'error' => 'Invalid JSON file']);
                    break;
                }
                
                $name = pathinfo($file['name'], PATHINFO_FILENAME);
                $name = preg_replace('/[^a-zA-Z0-9_-]/', '', $name);
                $filename = 'boards/' . $name . '_' . time() . '.json';
                
                file_put_contents($filename, json_encode($data, JSON_PRETTY_PRINT));
                echo json_encode(['success' => true, 'filename' => basename($filename)]);
            }
        }
        break;

    case 'PUT':
        if ($action === 'save' && isset($_GET['board'])) {
            // Save board content
            $board = 'boards/' . basename($_GET['board']);
            $data = file_get_contents('php://input');
            
            // Validate JSON
            if (json_decode($data) === null) {
                echo json_encode(['success' => false, 'error' => 'Invalid JSON data']);
                break;
            }
            
            file_put_contents($board, $data);
            echo json_encode(['success' => true]);
        }
        break;

    case 'DELETE':
        if ($action === 'delete' && isset($_GET['board'])) {
            // Delete board
            $board = 'boards/' . basename($_GET['board']);
            if (file_exists($board)) {
                unlink($board);
                echo json_encode(['success' => true]);
            } else {
                echo json_encode(['success' => false, 'error' => 'Board not found']);
            }
        }
        break;
}
?>