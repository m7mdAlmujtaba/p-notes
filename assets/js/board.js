// Board management
const Board = {
    notes: [],
    currentBoard: null,
    currentBoardName: null,
    autoSaveTimer: null,
    
    init() {
        this.loadProjectsList();
    },
    
    async loadProjectsList() {
        try {
            const response = await fetch('api.php?action=list');
            const data = await response.json();
            
            if (data.success) {
                this.renderProjectsList(data.boards);
                document.getElementById('projectCount').textContent = data.boards.length;
            }
        } catch (error) {
            console.error('Failed to load projects:', error);
        }
    },
    
    renderProjectsList(boards) {
        const projectsList = document.getElementById('projectsList');
        if (!projectsList) return;
        
        if (!boards || boards.length === 0) {
            projectsList.innerHTML = '<div class="text-sm text-stone-400 p-3 text-center">No projects yet</div>';
            return;
        }
        
        projectsList.innerHTML = boards.map(board => `
            <div class="board-item group flex items-center justify-between p-2.5 rounded-xl cursor-pointer ${board.filename === this.currentBoard ? 'active' : ''}" 
                 data-board="${board.filename}">
                <div class="flex items-center gap-2.5 truncate flex-1" onclick="Board.loadBoard('${board.filename}')">
                    <i class="fa-regular fa-file-lines text-stone-400"></i>
                    <div class="flex-1 truncate">
                        <div class="text-sm font-medium truncate">${board.name.replace(/_\d+$/, '')}</div>
                        <div class="text-xs text-stone-400">${board.noteCount || 0} notes · ${Utils.formatDate(board.modified)}</div>
                    </div>
                </div>
                <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <i class="fa-regular fa-trash-can text-stone-400 hover:text-rose-500 text-sm p-1.5 rounded-lg hover:bg-rose-50 cursor-pointer" onclick="Board.deleteBoard('${board.filename}', event)"></i>
                </div>
            </div>
        `).join('');
    },
    
    async loadBoard(filename) {
        try {
            const response = await fetch(`api.php?action=load&board=${encodeURIComponent(filename)}`);
            
            if (!response.ok) {
                throw new Error('Failed to load board');
            }
            
            const notes = await response.json();
            
            if (notes.error) {
                throw new Error(notes.error);
            }
            
            this.notes = Array.isArray(notes) ? notes : [];
            this.currentBoard = filename;
            this.currentBoardName = filename.replace('.json', '');
            
            document.getElementById('currentBoardTitle').textContent = this.currentBoardName.replace(/_\d+$/, '');
            document.getElementById('saveBoardBtn').classList.remove('opacity-50', 'pointer-events-none');
            document.getElementById('exportCurrentBtn').classList.remove('opacity-50', 'pointer-events-none');
            document.getElementById('addNoteBtn').classList.remove('opacity-50', 'pointer-events-none');
            
            App.renderBoard();
            
            // Update URL
            window.history.pushState({}, '', `?board=${encodeURIComponent(filename)}`);
            
            // Refresh projects list
            this.loadProjectsList();
            
        } catch (error) {
            console.error('Failed to load board:', error);
            Utils.showToast('Failed to load project', 'error');
        }
    },
    
    async saveBoard() {
        if (!this.currentBoard) return;
        
        try {
            const response = await fetch(`api.php?action=save&board=${encodeURIComponent(this.currentBoard)}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(this.notes)
            });
            
            const result = await response.json();
            if (result.success) {
                Utils.showToast('Board saved successfully');
            }
        } catch (error) {
            console.error('Failed to save:', error);
            Utils.showToast('Failed to save board', 'error');
        }
    },
    
    scheduleAutoSave() {
        if (this.autoSaveTimer) clearTimeout(this.autoSaveTimer);
        this.autoSaveTimer = setTimeout(() => this.saveBoard(), 2000);
    },
    
    async createNewBoard() {
        Modal.showPrompt({
            title: 'Create new project',
            placeholder: 'project name',
            defaultValue: 'my-project',
            onConfirm: async (name) => {
                if (!name) return;
                
                const sanitizedName = Utils.sanitizeFilename(name);
                
                try {
                    const response = await fetch('api.php?action=create', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ name: sanitizedName })
                    });
                    
                    const result = await response.json();
                    if (result.success) {
                        await this.loadBoard(result.filename);
                        await this.loadProjectsList();
                        Utils.showToast('Project created successfully');
                    }
                } catch (error) {
                    console.error('Failed to create board:', error);
                    Utils.showToast('Failed to create project', 'error');
                }
            }
        });
    },
    
    async deleteBoard(filename, event) {
        event.stopPropagation();
        
        Modal.show({
            title: 'Delete project',
            message: 'Are you sure you want to delete this project? This action cannot be undone.',
            onConfirm: async () => {
                try {
                    const response = await fetch(`api.php?action=delete&board=${encodeURIComponent(filename)}`, {
                        method: 'DELETE'
                    });
                    
                    const result = await response.json();
                    if (result.success) {
                        if (this.currentBoard === filename) {
                            this.currentBoard = null;
                            this.notes = [];
                            App.renderEmptyState();
                        }
                        await this.loadProjectsList();
                        Utils.showToast('Project deleted');
                    }
                } catch (error) {
                    console.error('Failed to delete:', error);
                    Utils.showToast('Failed to delete project', 'error');
                }
            }
        });
    },
    
    exportBoard() {
        if (!this.notes) return;
        
        const dataStr = JSON.stringify(this.notes, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${(this.currentBoardName || 'board').replace(/[^a-z0-9]/gi, '_')}_${new Date().toISOString().slice(0,10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        Utils.showToast('Board exported successfully');
    },
    
    async importBoard(file) {
        const formData = new FormData();
        formData.append('board', file);
        
        try {
            const response = await fetch('api.php?action=import', {
                method: 'POST',
                body: formData
            });
            
            const result = await response.json();
            if (result.success) {
                await this.loadBoard(result.filename);
                await this.loadProjectsList();
                Utils.showToast('Board imported successfully');
            }
        } catch (error) {
            console.error('Failed to import:', error);
            Utils.showToast('Failed to import board', 'error');
        }
    }
};