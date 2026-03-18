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