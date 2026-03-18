// Main application
const App = {
    init() {
        // Initialize components
        Modal.init();
        Board.init();
        
        // Set up event listeners
        this.setupEventListeners();
        
        // Load board if specified
        if (typeof currentBoard !== 'undefined' && currentBoard) {
            Board.loadBoard(currentBoard);
        } else {
            this.renderEmptyState();
        }
    },
    
    setupEventListeners() {
        // New board button
        document.getElementById('newBoardBtn').addEventListener('click', () => Board.createNewBoard());
        
        // Import button
        document.getElementById('importBoardBtn').addEventListener('click', () => {
            document.getElementById('importArea').classList.toggle('hidden');
        });
        
        // Select file button
        document.getElementById('selectFileBtn').addEventListener('click', () => {
            document.getElementById('importFile').click();
        });
        
        // File import
        document.getElementById('importFile').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                Board.importBoard(file);
                document.getElementById('importArea').classList.add('hidden');
            }
        });
        
        // Save board
        document.getElementById('saveBoardBtn').addEventListener('click', () => Board.saveBoard());
        
        // Export board
        document.getElementById('exportCurrentBtn').addEventListener('click', () => Board.exportBoard());
        
        // Add note
        document.getElementById('addNoteBtn').addEventListener('click', () => this.addNewNote());
        document.getElementById('addFirstNote')?.addEventListener('click', () => this.addNewNote());
    },
    
    renderBoard() {
        const grid = document.getElementById('notesGrid');
        const emptyState = document.getElementById('emptyState');
        
        grid.innerHTML = '';
        
        if (!Board.notes || Board.notes.length === 0) {
            this.renderEmptyState();
            return;
        }
        
        emptyState.classList.add('hidden');
        grid.classList.remove('hidden');
        
        Board.notes.forEach(note => {
            if (note && note.id) {
                const card = Cards.createCard(
                    note, 
                    Board.notes, 
                    () => this.renderBoard(), 
                    () => Board.scheduleAutoSave()
                );
                grid.appendChild(card);
            }
        });
        
        // Initialize drag and drop
        DragDrop.init(Board.notes, () => this.renderBoard(), () => Board.scheduleAutoSave());
        DragDrop.attachListeners();
    },
    
    renderEmptyState() {
        const grid = document.getElementById('notesGrid');
        const emptyState = document.getElementById('emptyState');
        
        if (grid) grid.classList.add('hidden');
        if (emptyState) {
            emptyState.classList.remove('hidden');
            emptyState.innerHTML = `
                <div class="w-20 h-20 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i class="fa-regular fa-note-sticky text-3xl text-stone-400"></i>
                </div>
                <p class="text-stone-500 mb-4">No notes in this project yet</p>
                <button id="addFirstNote" class="bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-sm px-6 py-2.5 rounded-xl shadow-sm inline-flex items-center gap-2 hover:from-blue-600 hover:to-indigo-600 transition-all">
                    <i class="fa-regular fa-square-plus"></i> create first note
                </button>
            `;
            document.getElementById('addFirstNote').addEventListener('click', () => this.addNewNote());
        }
    },
    
    addNewNote() {
        if (!Board.notes) Board.notes = [];
        
        Board.notes.push({
            id: Utils.getId(),
            blocks: [
                { type: 'text', value: '✏️ new note' },
                { type: 'task', value: 'add tasks here' }
            ]
        });
        
        this.renderBoard();
        Board.scheduleAutoSave();
    }
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => App.init());