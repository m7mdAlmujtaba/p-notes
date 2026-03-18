<?php
// Create boards directory if it doesn't exist
if (!file_exists('boards')) {
    mkdir('boards', 0777, true);
}

// Get list of all board files
$boards = glob('boards/*.json');
$boardList = [];
foreach ($boards as $board) {
    $boardList[] = [
        'filename' => basename($board),
        'name' => pathinfo($board, PATHINFO_FILENAME),
        'modified' => filemtime($board)
    ];
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>P-Notes - Smart Project Boards</title>
    <!-- Tailwind + Font Awesome 6 -->
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css">
    <!-- Custom styles -->
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body class="bg-gradient-to-br from-stone-50 to-stone-100 antialiased font-sans min-h-screen">
    <div class="max-w-7xl mx-auto px-4 py-6 md:px-6 lg:px-8">
        <!-- Header with glass morphism -->
        <?php include 'templates/header.php'; ?>

        <!-- Main content: Sidebar + Grid -->
        <div class="flex flex-col lg:flex-row gap-6">
            <!-- Projects Sidebar - Collapsible -->
            <?php include 'templates/sidebar.php'; ?>

            <!-- Main Board Area -->
            <div class="flex-1">
                <!-- Board Header -->
                <?php include 'templates/board-header.php'; ?>

                <!-- Notes Grid -->
                <div id="notesGrid" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 auto-rows-min">
                    <!-- Notes will be loaded here -->
                </div>

                <!-- Empty State -->
                <?php include 'templates/empty-state.php'; ?>
            </div>
        </div>
    </div>

    <!-- Modal Dialog -->
    <?php include 'templates/modal.php'; ?>

    <!-- Templates -->
    <?php include 'templates/item-templates.php'; ?>

    <script>
        // Pass PHP variables to JavaScript
        const currentBoard = <?php echo isset($_GET['board']) ? json_encode($_GET['board']) : 'null'; ?>;
    </script>
    
    <!-- JavaScript modules -->
    <script src="assets/js/utils.js"></script>
    <script src="assets/js/modal.js"></script>
    <script src="assets/js/templates.js"></script>
    <script src="assets/js/cards.js"></script>
    <script src="assets/js/dragdrop.js"></script>
    <script src="assets/js/board.js"></script>
    <script src="assets/js/app.js"></script>
</body>
</html>