// Board management
const Board = {
    notes: [],
    currentBoard: null,
    currentBoardName: null,
    autoSaveTimer: null,
    sidebarCollapsed: false,
    
    init() {
        this.loadProjectsList();
        this.initSidebar();
    },
    
    initSidebar() {
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('sidebarOverlay');
        const toggleBtn = document.getElementById('toggleSidebarBtn');
        const collapseBtn = document.getElementById('collapseSidebar');
        
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                sidebar.classList.remove('-translate-x-full');
                overlay.classList.remove('hidden');
            });
        }
        
        if (collapseBtn) {
            collapseBtn.addEventListener('click', () => {
                sidebar.classList.add('-translate-x-full');
                overlay.classList.add('hidden');
            });
        }
        
        if (overlay) {
            overlay.addEventListener('click', () => {
                sidebar.classList.add('-translate-x-full');
                overlay.classList.add('hidden');
            });
        }
        
        // Check local storage for sidebar state
        const savedState = localStorage.getItem('sidebarCollapsed');
        if (savedState === 'true' && window.innerWidth < 1024) {
            sidebar.classList.add('-translate-x-full');
        }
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
        
        projectsList.innerHTML = '';
        
        boards.forEach(board => {
            const isActive = board.filename === this.currentBoard;
            const item = Templates.renderProjectItem(board, isActive, {
                onLoad: (filename) => this.loadBoard(filename),
                onRename: (filename, currentName) => this.renameBoard(filename, currentName),
                onDelete: (filename, event) => this.deleteBoard(filename, event)
            });
            
            if (item) {
                projectsList.appendChild(item);
            }
        });
    },
    
    async renameBoard(filename, currentName) {
        Modal.showPrompt({
            title: 'Rename project',
            defaultValue: currentName,
            placeholder: 'project name',
            onConfirm: async (newName) => {
                if (!newName || newName === currentName) return;
                
                // This would need a server endpoint to rename the file
                // For now, we'll simulate it by creating a new file and deleting the old one
                const sanitizedName = Utils.sanitizeFilename(newName);
                
                try {
                    // Create new board with same content
                    const response = await fetch(`api.php?action=load&board=${encodeURIComponent(filename)}`);
                    const notes = await response.json();
                    
                    const createResponse = await fetch('api.php?action=create', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ name: sanitizedName })
                    });
                    
                    const createResult = await createResponse.json();
                    
                    if (createResult.success) {
                        // Save the old notes to new board
                        await fetch(`api.php?action=save&board=${encodeURIComponent(createResult.filename)}`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(notes)
                        });
                        
                        // Delete old board
                        await fetch(`api.php?action=delete&board=${encodeURIComponent(filename)}`, {
                            method: 'DELETE'
                        });
                        
                        if (this.currentBoard === filename) {
                            await this.loadBoard(createResult.filename);
                        }
                        
                        await this.loadProjectsList();
                        Utils.showToast('Project renamed successfully');
                    }
                } catch (error) {
                    console.error('Failed to rename:', error);
                    Utils.showToast('Failed to rename project', 'error');
                }
            }
        });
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
            
            // Close sidebar on mobile
            if (window.innerWidth < 1024) {
                document.getElementById('sidebar')?.classList.add('-translate-x-full');
                document.getElementById('sidebarOverlay')?.classList.add('hidden');
            }
            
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