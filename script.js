// State management - remove currentBoard from here since it's passed from PHP
let currentNotes = [];
let currentBoardName = null;
let autoSaveTimer = null;

// DOM elements
const grid = document.getElementById('notesGrid');
const projectsList = document.getElementById('projectsList');
const currentBoardTitle = document.getElementById('currentBoardTitle');
const emptyState = document.getElementById('emptyState');
const saveBoardBtn = document.getElementById('saveBoardBtn');
const exportCurrentBtn = document.getElementById('exportCurrentBtn');
const newBoardBtn = document.getElementById('newBoardBtn');
const importBoardBtn = document.getElementById('importBoardBtn');
const importArea = document.getElementById('importArea');
const importFile = document.getElementById('importFile');
const selectFileBtn = document.getElementById('selectFileBtn');
const addFirstNote = document.getElementById('addFirstNote');

// Helper: Generate ID
const getId = () => Date.now() + '-' + Math.random().toString(36).substring(2, 8);

// Check if currentBoard is defined (from PHP)
if (typeof currentBoard !== 'undefined' && currentBoard) {
    loadBoard(currentBoard);
} else {
    // No board selected, show empty state
    renderEmptyState();
}

// Load projects list
loadProjectsList();

// Event Listeners
newBoardBtn.addEventListener('click', createNewBoard);
importBoardBtn.addEventListener('click', () => importArea.classList.toggle('hidden'));
selectFileBtn.addEventListener('click', () => importFile.click());
importFile.addEventListener('change', handleFileImport);
saveBoardBtn.addEventListener('click', saveCurrentBoard);
exportCurrentBtn.addEventListener('click', exportCurrentBoard);
if (addFirstNote) {
    addFirstNote.addEventListener('click', addNewNote);
}

// Render empty state when no board is selected
function renderEmptyState() {
    if (!grid) return;
    
    grid.innerHTML = '';
    grid.classList.add('hidden');
    emptyState.classList.remove('hidden');
    emptyState.innerHTML = `
        <i class="fa-regular fa-folder-open text-4xl text-stone-300 mb-3"></i>
        <p class="text-stone-500 mb-4">Select a project from the sidebar or create a new one</p>
        <button id="createFirstProject" class="bg-white hover:bg-stone-50 text-stone-700 text-sm px-5 py-2 rounded-2xl shadow-sm border border-stone-200/70 inline-flex items-center gap-2">
            <i class="fa-regular fa-square-plus"></i> create new project
        </button>
    `;
    document.getElementById('createFirstProject')?.addEventListener('click', createNewBoard);
}

// Load projects list from server
async function loadProjectsList() {
    try {
        const response = await fetch('api.php?action=list');
        const data = await response.json();
        
        if (data.success) {
            renderProjectsList(data.boards);
        }
    } catch (error) {
        console.error('Failed to load projects:', error);
        if (projectsList) {
            projectsList.innerHTML = '<div class="text-sm text-rose-500 p-2">Failed to load projects</div>';
        }
    }
}

// Render projects in sidebar
function renderProjectsList(boards) {
    if (!projectsList) return;
    
    if (!boards || boards.length === 0) {
        projectsList.innerHTML = '<div class="text-sm text-stone-400 p-2 text-center">No projects yet</div>';
        return;
    }
    
    projectsList.innerHTML = boards.map(board => `
        <div class="board-item group flex items-center justify-between p-2 rounded-lg hover:bg-stone-100 cursor-pointer ${board.filename === currentBoard ? 'active bg-blue-50' : ''}" 
             data-board="${board.filename}">
            <div class="flex items-center gap-2 truncate flex-1" onclick="window.location.href='?board=${encodeURIComponent(board.filename)}'">
                <i class="fa-regular fa-file-lines text-stone-400"></i>
                <span class="text-sm truncate">${board.name.replace(/_\d+$/, '')}</span>
                <span class="text-xs text-stone-400 ml-1">(${board.noteCount || 0})</span>
            </div>
            <div class="flex gap-1 opacity-0 group-hover:opacity-100">
                <i class="fa-regular fa-pen-to-square text-xs text-stone-400 hover:text-blue-500 edit-board" onclick="renameBoard('${board.filename}', event)"></i>
                <i class="fa-regular fa-trash-can text-xs text-stone-400 hover:text-rose-500 delete-board" onclick="deleteBoard('${board.filename}', event)"></i>
            </div>
        </div>
    `).join('');
}

// Load a specific board
async function loadBoard(filename) {
    try {
        const response = await fetch(`api.php?action=load&board=${encodeURIComponent(filename)}`);
        
        if (!response.ok) {
            throw new Error('Failed to load board');
        }
        
        const notes = await response.json();
        
        // Check if the response is an error object
        if (notes.error) {
            throw new Error(notes.error);
        }
        
        currentNotes = Array.isArray(notes) ? notes : [];
        currentBoardName = filename.replace('.json', '');
        
        if (currentBoardTitle) {
            currentBoardTitle.textContent = currentBoardName.replace(/_\d+$/, '');
        }
        
        if (saveBoardBtn) {
            saveBoardBtn.classList.remove('opacity-50', 'pointer-events-none');
        }
        
        if (exportCurrentBtn) {
            exportCurrentBtn.classList.remove('opacity-50', 'pointer-events-none');
        }
        
        renderBoard();
        
        // Update URL without reload
        window.history.pushState({}, '', `?board=${encodeURIComponent(filename)}`);
        
        // Refresh projects list to update active state
        loadProjectsList();
    } catch (error) {
        console.error('Failed to load board:', error);
        if (emptyState) {
            emptyState.innerHTML = `
                <i class="fa-regular fa-circle-exclamation text-4xl text-rose-300 mb-3"></i>
                <p class="text-stone-500 mb-2">Failed to load project</p>
                <p class="text-xs text-rose-400 mb-4">${error.message}</p>
                <button onclick="window.location.href='?'" class="bg-white hover:bg-stone-50 text-stone-700 text-sm px-5 py-2 rounded-2xl shadow-sm border border-stone-200/70 inline-flex items-center gap-2">
                    <i class="fa-regular fa-arrow-left"></i> go back
                </button>
            `;
            emptyState.classList.remove('hidden');
        }
        if (grid) {
            grid.classList.add('hidden');
        }
    }
}

// Render the current board
function renderBoard() {
    if (!grid) return;
    
    grid.innerHTML = '';
    
    if (!currentNotes || currentNotes.length === 0) {
        if (emptyState) {
            emptyState.classList.remove('hidden');
            emptyState.innerHTML = `
                <i class="fa-regular fa-note-sticky text-4xl text-stone-300 mb-3"></i>
                <p class="text-stone-500 mb-4">No notes in this project yet</p>
                <button id="addFirstNote" class="bg-white hover:bg-stone-50 text-stone-700 text-sm px-5 py-2 rounded-2xl shadow-sm border border-stone-200/70 inline-flex items-center gap-2">
                    <i class="fa-regular fa-square-plus"></i> create first note
                </button>
            `;
        }
        grid.classList.add('hidden');
        document.getElementById('addFirstNote')?.addEventListener('click', addNewNote);
        return;
    }
    
    if (emptyState) {
        emptyState.classList.add('hidden');
    }
    grid.classList.remove('hidden');
    
    currentNotes.forEach(note => {
        if (note && note.id) {
            grid.appendChild(createCard(note));
        }
    });
    
    attachDragListeners();
}

// Create a card
function createCard(note) {
    const card = document.createElement('div');
    card.className = 'note-card bg-white/90 backdrop-blur-sm rounded-3xl border border-stone-200/60 p-5 shadow-sm hover:shadow-lg transition relative';
    card.dataset.id = note.id;
    card.setAttribute('draggable', 'true');

    const header = document.createElement('div');
    header.className = 'flex items-center justify-between mb-3';
    header.innerHTML = `<span class="text-xs font-mono text-stone-400 bg-stone-100 px-2 py-0.5 rounded-full">⸻</span>
        <i class="fa-regular fa-trash-can text-stone-300 hover:text-rose-500 transition text-sm delete-root"></i>`;

    const blocksDiv = document.createElement('div');
    blocksDiv.className = 'flex flex-col gap-2 min-h-[60px] mb-2';
    blocksDiv.dataset.rootId = note.id;

    // Make sure blocks array exists
    if (note.blocks && Array.isArray(note.blocks)) {
        note.blocks.forEach((block, index) => {
            if (block.type === 'text') {
                blocksDiv.appendChild(createTextElement(block.value, note.id, index));
            } else {
                blocksDiv.appendChild(createTaskElement(block.value, note.id, index));
            }
        });
    }

    const footer = document.createElement('div');
    footer.className = 'mt-3 flex flex-wrap gap-2 items-center text-stone-400 border-t border-stone-100 pt-3';
    footer.innerHTML = `
        <button class="add-text-btn text-xs bg-stone-50 hover:bg-stone-100 px-3 py-1.5 rounded-full flex items-center gap-1"><i class="fa-regular fa-note-sticky"></i> text</button>
        <button class="add-task-btn text-xs bg-stone-50 hover:bg-stone-100 px-3 py-1.5 rounded-full flex items-center gap-1"><i class="fa-regular fa-rectangle-list"></i> task</button>
    `;

    card.appendChild(header);
    card.appendChild(blocksDiv);
    card.appendChild(footer);

    // Root delete
    card.querySelector('.delete-root').addEventListener('click', (e) => {
        e.stopPropagation();
        currentNotes = currentNotes.filter(n => n.id !== note.id);
        renderBoard();
        scheduleAutoSave();
    });

    // Add text
    card.querySelector('.add-text-btn').addEventListener('click', () => {
        const targetNote = currentNotes.find(n => n.id === note.id);
        if (targetNote) {
            if (!targetNote.blocks) targetNote.blocks = [];
            targetNote.blocks.push({ type: 'text', value: 'new note 📝' });
            renderBoard();
            scheduleAutoSave();
        }
    });

    // Add task
    card.querySelector('.add-task-btn').addEventListener('click', () => {
        const targetNote = currentNotes.find(n => n.id === note.id);
        if (targetNote) {
            if (!targetNote.blocks) targetNote.blocks = [];
            targetNote.blocks.push({ type: 'task', value: 'to do' });
            renderBoard();
            scheduleAutoSave();
        }
    });

    return card;
}

// Text element
function createTextElement(text, rootId, idx) {
    const container = document.createElement('div');
    container.className = 'text-block group flex items-start gap-1 p-1 pl-2 text-stone-700 text-sm rounded-lg hover:bg-stone-50/50 transition';
    container.dataset.root = rootId;
    container.dataset.index = idx;
    container.dataset.type = 'text';

    const bullet = document.createElement('i');
    bullet.className = 'fa-regular fa-note-sticky text-stone-300 text-[10px] mt-1';

    const contentSpan = document.createElement('span');
    contentSpan.className = 'flex-1 editable-text px-1 py-0.5 rounded outline-none';
    contentSpan.contentEditable = 'true';
    contentSpan.innerText = text || '';

    const delIcon = document.createElement('i');
    delIcon.className = 'fa-regular fa-trash-can text-stone-200 hover:text-rose-400 text-xs delete-block invisible group-hover:visible';

    contentSpan.addEventListener('blur', (e) => {
        const newVal = e.target.innerText.trim() || ' ';
        const note = currentNotes.find(n => n.id === rootId);
        if (note && note.blocks && note.blocks[idx]) {
            note.blocks[idx].value = newVal;
            scheduleAutoSave();
        }
    });

    delIcon.addEventListener('click', (e) => {
        e.stopPropagation();
        const note = currentNotes.find(n => n.id === rootId);
        if (note && note.blocks && note.blocks[idx]) {
            note.blocks.splice(idx, 1);
            renderBoard();
            scheduleAutoSave();
        }
    });

    container.appendChild(bullet);
    container.appendChild(contentSpan);
    container.appendChild(delIcon);
    return container;
}

// Task element
function createTaskElement(text, rootId, idx) {
    const template = document.getElementById('taskTemplate');
    if (!template) return document.createElement('div');
    
    const fragment = template.content.cloneNode(true);
    const taskDiv = fragment.querySelector('.nested-item');
    if (!taskDiv) return document.createElement('div');
    
    taskDiv.querySelector('.task-text').textContent = text || 'task';
    taskDiv.dataset.root = rootId;
    taskDiv.dataset.index = idx;
    taskDiv.dataset.type = 'task';

    const deleteIcon = taskDiv.querySelector('.delete-task');
    if (deleteIcon) {
        deleteIcon.addEventListener('click', (e) => {
            e.stopPropagation();
            const note = currentNotes.find(n => n.id === rootId);
            if (note && note.blocks && note.blocks[idx] && note.blocks[idx].type === 'task') {
                note.blocks.splice(idx, 1);
                renderBoard();
                scheduleAutoSave();
            }
        });
    }

    const taskSpan = taskDiv.querySelector('.task-text');
    if (taskSpan) {
        taskSpan.contentEditable = 'true';
        taskSpan.classList.add('editable-text', 'px-1');
        taskSpan.addEventListener('blur', (e) => {
            const newVal = e.target.innerText.trim() || 'task';
            const note = currentNotes.find(n => n.id === rootId);
            if (note && note.blocks && note.blocks[idx]) {
                note.blocks[idx].value = newVal;
                scheduleAutoSave();
            }
        });
    }

    return taskDiv;
}

// Drag and drop functions
let draggedTask = null;
let sourceRootId = null;
let sourceIndex = -1;
let draggedRootId = null;

function attachDragListeners() {
    // Remove existing listeners first to prevent duplicates
    document.querySelectorAll('.note-card').forEach(card => {
        card.removeEventListener('dragstart', handleRootDragStart);
        card.removeEventListener('dragend', handleRootDragEnd);
        card.removeEventListener('dragover', handleRootDragOver);
        card.removeEventListener('dragleave', handleRootDragLeave);
        card.removeEventListener('drop', handleRootDrop);
        
        card.addEventListener('dragstart', handleRootDragStart);
        card.addEventListener('dragend', handleRootDragEnd);
        card.addEventListener('dragover', handleRootDragOver);
        card.addEventListener('dragleave', handleRootDragLeave);
        card.addEventListener('drop', handleRootDrop);
    });

    document.querySelectorAll('.nested-item').forEach(task => {
        task.removeEventListener('dragstart', handleTaskDragStart);
        task.removeEventListener('dragend', handleTaskDragEnd);
        
        task.addEventListener('dragstart', handleTaskDragStart);
        task.addEventListener('dragend', handleTaskDragEnd);
    });

    document.querySelectorAll('.flex.flex-col.gap-2.min-h-\\[60px\\]').forEach(container => {
        container.removeEventListener('dragover', handleContainerDragOver);
        container.removeEventListener('dragleave', handleContainerDragLeave);
        container.removeEventListener('drop', handleContainerDrop);
        
        container.addEventListener('dragover', handleContainerDragOver);
        container.addEventListener('dragleave', handleContainerDragLeave);
        container.addEventListener('drop', handleContainerDrop);
    });

    document.addEventListener('dragover', e => e.preventDefault());
    document.addEventListener('drop', e => e.preventDefault());
}

function handleRootDragStart(e) {
    if (e.target.closest('.nested-item')) {
        e.preventDefault();
        e.stopPropagation();
        return false;
    }
    this.classList.add('dragging');
    draggedRootId = this.dataset.id;
    e.dataTransfer.setData('text/plain', 'root-' + this.dataset.id);
    e.dataTransfer.effectAllowed = 'move';
}

function handleRootDragEnd(e) {
    this.classList.remove('dragging');
    document.querySelectorAll('.note-card').forEach(c => c.classList.remove('drag-over'));
    draggedRootId = null;
}

function handleRootDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (!e.currentTarget.classList.contains('dragging')) {
        e.currentTarget.classList.add('drag-over');
    }
}

function handleRootDragLeave(e) { 
    e.currentTarget.classList.remove('drag-over'); 
}

function handleRootDrop(e) {
    e.preventDefault();
    const targetCard = e.currentTarget;
    targetCard.classList.remove('drag-over');
    const dragData = e.dataTransfer.getData('text/plain');
    if (!dragData || !dragData.startsWith('root-')) return;

    const draggedId = dragData.replace('root-', '');
    if (draggedId === targetCard.dataset.id) return;

    const draggedIdx = currentNotes.findIndex(n => n.id === draggedId);
    const targetIdx = currentNotes.findIndex(n => n.id === targetCard.dataset.id);
    if (draggedIdx === -1 || targetIdx === -1) return;
    
    const [moved] = currentNotes.splice(draggedIdx, 1);
    currentNotes.splice(targetIdx, 0, moved);
    renderBoard();
    scheduleAutoSave();
}

function handleTaskDragStart(e) {
    e.stopPropagation();
    draggedTask = this;
    sourceRootId = this.dataset.root;
    sourceIndex = parseInt(this.dataset.index, 10);
    e.dataTransfer.setData('text/plain', 'task-' + sourceRootId + '-' + sourceIndex);
    e.dataTransfer.effectAllowed = 'move';
    this.classList.add('dragging');
}

function handleTaskDragEnd(e) {
    this.classList.remove('dragging');
    document.querySelectorAll('.flex.flex-col.gap-2.min-h-\\[60px\\]').forEach(c => c.classList.remove('drag-over'));
    draggedTask = null;
    sourceRootId = null;
}

function handleContainerDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    e.currentTarget.classList.add('drag-over');
}

function handleContainerDragLeave(e) {
    e.currentTarget.classList.remove('drag-over');
}

function handleContainerDrop(e) {
    e.preventDefault();
    const targetContainer = e.currentTarget;
    targetContainer.classList.remove('drag-over');
    const dragData = e.dataTransfer.getData('text/plain');
    if (!dragData || !dragData.startsWith('task-')) return;

    const parts = dragData.split('-');
    if (parts.length < 3) return;
    const srcRoot = parts[1];
    const srcIdx = parseInt(parts[2], 10);

    const targetRootId = targetContainer.dataset.rootId;
    if (!targetRootId) return;

    const sourceNote = currentNotes.find(n => n.id === srcRoot);
    const targetNote = currentNotes.find(n => n.id === targetRootId);
    if (!sourceNote || !targetNote) return;

    if (srcIdx < 0 || srcIdx >= (sourceNote.blocks || []).length) return;
    const block = sourceNote.blocks[srcIdx];
    if (!block || block.type !== 'task') return;

    const [movedTask] = sourceNote.blocks.splice(srcIdx, 1);

    if (targetRootId === srcRoot) {
        const children = Array.from(targetContainer.children);
        const mouseY = e.clientY;
        let insertBeforeIndex = children.length;

        for (let i = 0; i < children.length; i++) {
            const rect = children[i].getBoundingClientRect();
            if (mouseY < rect.top + rect.height / 2) {
                insertBeforeIndex = i;
                break;
            }
        }
        let adjustedIdx = insertBeforeIndex;
        if (srcIdx < insertBeforeIndex) {
            adjustedIdx = insertBeforeIndex - 1;
        }
        targetNote.blocks.splice(adjustedIdx, 0, { type: 'task', value: movedTask.value });
    } else {
        if (!targetNote.blocks) targetNote.blocks = [];
        targetNote.blocks.push({ type: 'task', value: movedTask.value });
    }

    renderBoard();
    scheduleAutoSave();
}

// Auto-save functionality
function scheduleAutoSave() {
    if (autoSaveTimer) clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(saveCurrentBoard, 2000);
}

async function saveCurrentBoard() {
    if (!currentBoard) return;
    
    try {
        const response = await fetch(`api.php?action=save&board=${encodeURIComponent(currentBoard)}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(currentNotes)
        });
        
        const result = await response.json();
        if (result.success) {
            if (saveBoardBtn) {
                saveBoardBtn.innerHTML = '<i class="fa-regular fa-circle-check"></i> saved';
                setTimeout(() => {
                    saveBoardBtn.innerHTML = '<i class="fa-regular fa-floppy-disk"></i> save changes';
                }, 2000);
            }
        }
    } catch (error) {
        console.error('Failed to save:', error);
        if (saveBoardBtn) {
            saveBoardBtn.innerHTML = '<i class="fa-regular fa-circle-exclamation"></i> error';
            setTimeout(() => {
                saveBoardBtn.innerHTML = '<i class="fa-regular fa-floppy-disk"></i> save changes';
            }, 2000);
        }
    }
}

// Export current board
function exportCurrentBoard() {
    if (!currentNotes) return;
    
    const dataStr = JSON.stringify(currentNotes, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(currentBoardName || 'board').replace(/[^a-z0-9]/gi, '_')}_${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

// Create new board
async function createNewBoard() {
    const name = prompt('Enter project name:', 'my-project');
    if (!name) return;
    
    // Sanitize name
    const sanitizedName = name.replace(/[^a-zA-Z0-9_-]/g, '_');
    
    try {
        const response = await fetch('api.php?action=create', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: sanitizedName })
        });
        
        const result = await response.json();
        if (result.success) {
            await loadBoard(result.filename);
            await loadProjectsList();
        } else {
            alert('Failed to create project: ' + (result.error || 'Unknown error'));
        }
    } catch (error) {
        console.error('Failed to create board:', error);
        alert('Failed to create project. Check console for details.');
    }
}

// Handle file import
async function handleFileImport(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const formData = new FormData();
    formData.append('board', file);
    
    try {
        const response = await fetch('api.php?action=import', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        if (result.success) {
            await loadBoard(result.filename);
            await loadProjectsList();
            importArea.classList.add('hidden');
            importFile.value = ''; // Clear input
        } else {
            alert('Failed to import: ' + (result.error || 'Invalid JSON'));
        }
    } catch (error) {
        console.error('Failed to import:', error);
        alert('Failed to import file. Check console for details.');
    }
}

// Delete board
async function deleteBoard(filename, event) {
    event.stopPropagation();
    event.preventDefault();
    
    if (!confirm('Delete this project permanently? This action cannot be undone.')) return;
    
    try {
        const response = await fetch(`api.php?action=delete&board=${encodeURIComponent(filename)}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        if (result.success) {
            if (currentBoard === filename) {
                currentBoard = null;
                currentNotes = [];
                if (currentBoardTitle) {
                    currentBoardTitle.textContent = 'Select a project';
                }
                if (saveBoardBtn) {
                    saveBoardBtn.classList.add('opacity-50', 'pointer-events-none');
                }
                if (exportCurrentBtn) {
                    exportCurrentBtn.classList.add('opacity-50', 'pointer-events-none');
                }
                renderEmptyState();
            }
            await loadProjectsList();
        } else {
            alert('Failed to delete: ' + (result.error || 'Unknown error'));
        }
    } catch (error) {
        console.error('Failed to delete:', error);
        alert('Failed to delete project. Check console for details.');
    }
}

// Rename board
function renameBoard(filename, event) {
    event.stopPropagation();
    event.preventDefault();
    
    const currentName = filename.replace('.json', '').replace(/_\d+$/, '');
    const newName = prompt('Enter new project name:', currentName);
    
    if (!newName || newName === currentName) return;
    
    // This would require additional server endpoint
    alert('Rename functionality - would update filename to: ' + newName);
    // In a real implementation, you'd call an API endpoint to rename the file
}

// Add new note to current board
function addNewNote() {
    if (!currentNotes) currentNotes = [];
    
    currentNotes.push({
        id: getId(),
        blocks: [
            { type: 'text', value: '✏️ new note' },
            { type: 'task', value: 'add tasks here' }
        ]
    });
    renderBoard();
    scheduleAutoSave();
}