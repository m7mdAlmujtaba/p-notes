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
    <!-- Tailwind + Font Awesome 6 (full kit) -->
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0-beta3/css/all.min.css">
    <!-- Custom styles -->
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body class="bg-gradient-to-br from-stone-50 to-stone-100 antialiased font-sans min-h-screen">
    <div class="max-w-7xl mx-auto px-4 py-6 md:px-6 lg:px-8">
        <!-- Header with glass morphism -->
        <div class="flex items-center justify-between mb-8 bg-white/70 backdrop-blur-lg rounded-2xl p-4 shadow-sm border border-white/20">
            <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                    <span class="text-white font-bold text-2xl">P</span>
                </div>
                <div>
                    <h1 class="text-2xl font-light tracking-tight text-stone-800">P<span class="font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">-Notes</span></h1>
                    <p class="text-xs text-stone-500">smart project boards</p>
                </div>
            </div>
            <div class="flex gap-3">
                <button id="newBoardBtn" class="group bg-white hover:bg-blue-50 text-stone-700 hover:text-blue-600 text-sm px-5 py-2.5 rounded-xl shadow-sm border border-stone-200/70 flex items-center gap-2 transition-all duration-200 hover:shadow-md">
                    <i class="fa-regular fa-folder-open text-blue-500 group-hover:scale-110 transition-transform"></i>
                    <span>new project</span>
                </button>
                <button id="importBoardBtn" class="group bg-white hover:bg-emerald-50 text-stone-700 hover:text-emerald-600 text-sm px-5 py-2.5 rounded-xl shadow-sm border border-stone-200/70 flex items-center gap-2 transition-all duration-200 hover:shadow-md">
                    <i class="fa-regular fa-file-import text-emerald-500 group-hover:scale-110 transition-transform"></i>
                    <span>import</span>
                </button>
            </div>
        </div>

        <!-- Main content: Sidebar + Grid -->
        <div class="flex flex-col lg:flex-row gap-6">
            <!-- Projects Sidebar - Glass style -->
            <div class="lg:w-72 shrink-0">
                <div class="bg-white/80 backdrop-blur-md rounded-2xl border border-white/50 p-5 shadow-lg sticky top-4">
                    <div class="flex items-center justify-between mb-4">
                        <h2 class="text-sm font-semibold text-stone-600 flex items-center gap-2">
                            <i class="fa-regular fa-layer-group text-blue-500"></i>
                            <span>your projects</span>
                        </h2>
                        <span class="text-xs bg-stone-100 px-2 py-1 rounded-full text-stone-500" id="projectCount">0</span>
                    </div>
                    
                    <div id="projectsList" class="space-y-1.5 max-h-[calc(100vh-280px)] overflow-y-auto pr-1 custom-scrollbar">
                        <!-- Projects will be loaded here -->
                    </div>
                    
                    <!-- Import area (hidden by default) -->
                    <div id="importArea" class="mt-5 hidden">
                        <div class="border-2 border-dashed border-blue-200 bg-blue-50/30 rounded-xl p-5 text-center">
                            <i class="fa-regular fa-cloud-arrow-up text-3xl text-blue-400 mb-2"></i>
                            <p class="text-xs text-stone-500 mb-3">drop JSON file or click to upload</p>
                            <input type="file" id="importFile" accept=".json" class="hidden">
                            <button id="selectFileBtn" class="text-xs bg-white px-4 py-2 rounded-lg shadow-sm border border-stone-200 hover:bg-blue-50 transition-colors">
                                <i class="fa-regular fa-folder-open mr-1"></i> select file
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Main Board Area -->
            <div class="flex-1">
                <!-- Board Header -->
                <div class="flex items-center justify-between mb-5 bg-white/50 backdrop-blur-sm rounded-xl p-3 border border-white/50">
                    <div class="flex items-center gap-4">
                        <div class="flex items-center gap-2">
                            <i class="fa-regular fa-table-layout text-stone-400"></i>
                            <h2 id="currentBoardTitle" class="text-base font-medium text-stone-700">
                                <?php echo isset($_GET['board']) ? htmlspecialchars(pathinfo($_GET['board'], PATHINFO_FILENAME)) : 'Select a project'; ?>
                            </h2>
                        </div>
                        <div class="flex gap-2">
                            <button id="saveBoardBtn" class="text-xs bg-white px-4 py-2 rounded-lg shadow-sm border border-stone-200/70 flex items-center gap-1.5 hover:bg-blue-50 transition-colors <?php echo !isset($_GET['board']) ? 'opacity-50 pointer-events-none' : ''; ?>">
                                <i class="fa-regular fa-floppy-disk text-blue-500"></i>
                                <span>save</span>
                            </button>
                            <button id="exportCurrentBtn" class="text-xs bg-white px-4 py-2 rounded-lg shadow-sm border border-stone-200/70 flex items-center gap-1.5 hover:bg-emerald-50 transition-colors <?php echo !isset($_GET['board']) ? 'opacity-50 pointer-events-none' : ''; ?>">
                                <i class="fa-regular fa-file-export text-emerald-500"></i>
                                <span>export</span>
                            </button>
                        </div>
                    </div>
                    <button id="addNoteBtn" class="text-xs bg-gradient-to-r from-blue-500 to-indigo-500 text-white px-4 py-2 rounded-lg shadow-sm flex items-center gap-1.5 hover:from-blue-600 hover:to-indigo-600 transition-all <?php echo !isset($_GET['board']) ? 'opacity-50 pointer-events-none' : ''; ?>">
                        <i class="fa-regular fa-square-plus"></i>
                        <span>add note</span>
                    </button>
                </div>

                <!-- Notes Grid - Masonry style -->
                <div id="notesGrid" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 auto-rows-min">
                    <!-- Notes will be loaded here -->
                </div>

                <!-- Empty State -->
                <div id="emptyState" class="hidden text-center py-16 bg-white/50 backdrop-blur-sm rounded-2xl border border-dashed border-stone-300">
                    <div class="w-20 h-20 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i class="fa-regular fa-note-sticky text-3xl text-stone-400"></i>
                    </div>
                    <p class="text-stone-500 mb-4">No notes in this project yet</p>
                    <button id="addFirstNote" class="bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-sm px-6 py-2.5 rounded-xl shadow-sm inline-flex items-center gap-2 hover:from-blue-600 hover:to-indigo-600 transition-all">
                        <i class="fa-regular fa-square-plus"></i> create first note
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- Modal Dialog -->
    <div id="modal" class="fixed inset-0 bg-black/50 backdrop-blur-sm hidden items-center justify-center z-50">
        <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 transform transition-all">
            <div class="flex items-center justify-between mb-4">
                <h3 id="modalTitle" class="text-lg font-semibold text-stone-800"></h3>
                <button id="closeModal" class="w-8 h-8 rounded-full hover:bg-stone-100 flex items-center justify-center transition-colors">
                    <i class="fa-regular fa-xmark text-stone-500"></i>
                </button>
            </div>
            <div id="modalContent" class="mb-6"></div>
            <div class="flex justify-end gap-3">
                <button id="modalCancel" class="px-4 py-2 text-sm text-stone-600 hover:bg-stone-100 rounded-lg transition-colors">cancel</button>
                <button id="modalConfirm" class="px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">confirm</button>
            </div>
        </div>
    </div>

    <!-- Templates -->
    <template id="taskTemplate">
        <div class="nested-item group flex items-center gap-2 p-2.5 pl-3 bg-white rounded-xl border border-stone-200 shadow-sm hover:shadow-md transition-all hover:border-blue-200" draggable="true">
            <i class="fa-regular fa-circle-dot text-xs text-stone-300 group-hover:text-blue-500"></i>
            <span class="task-text text-sm text-stone-700 flex-1 truncate">task</span>
            <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <i class="fa-regular fa-pen-to-square text-stone-300 hover:text-blue-500 text-xs cursor-pointer edit-task"></i>
                <i class="fa-regular fa-trash-can text-stone-300 hover:text-rose-500 text-xs cursor-pointer delete-task"></i>
            </div>
        </div>
    </template>

    <script>
        // Pass PHP variables to JavaScript
        const currentBoard = <?php echo isset($_GET['board']) ? json_encode($_GET['board']) : 'null'; ?>;
    </script>
    
    <!-- JavaScript modules -->
    <script src="assets/js/utils.js"></script>
    <script src="assets/js/modal.js"></script>
    <script src="assets/js/cards.js"></script>
    <script src="assets/js/dragdrop.js"></script>
    <script src="assets/js/board.js"></script>
    <script src="assets/js/app.js"></script>
</body>
</html>