// Drag and drop functionality
const DragDrop = {
    draggedTask: null,
    sourceRootId: null,
    sourceIndex: -1,
    draggedRootId: null,
    
    init(notes, renderCallback, saveCallback) {
        this.notes = notes;
        this.renderCallback = renderCallback;
        this.saveCallback = saveCallback;
        
        this.attachListeners();
    },
    
    attachListeners() {
        // Root cards
        document.querySelectorAll('.note-card').forEach(card => {
            card.removeEventListener('dragstart', this.handleRootDragStart);
            card.removeEventListener('dragend', this.handleRootDragEnd);
            card.removeEventListener('dragover', this.handleRootDragOver);
            card.removeEventListener('dragleave', this.handleRootDragLeave);
            card.removeEventListener('drop', this.handleRootDrop);
            
            card.addEventListener('dragstart', (e) => this.handleRootDragStart(e, card));
            card.addEventListener('dragend', (e) => this.handleRootDragEnd(e, card));
            card.addEventListener('dragover', (e) => this.handleRootDragOver(e, card));
            card.addEventListener('dragleave', (e) => this.handleRootDragLeave(e, card));
            card.addEventListener('drop', (e) => this.handleRootDrop(e, card));
        });

        // Tasks
        document.querySelectorAll('.nested-item').forEach(task => {
            task.removeEventListener('dragstart', this.handleTaskDragStart);
            task.removeEventListener('dragend', this.handleTaskDragEnd);
            
            task.addEventListener('dragstart', (e) => this.handleTaskDragStart(e, task));
            task.addEventListener('dragend', (e) => this.handleTaskDragEnd(e, task));
        });

        // Containers
        document.querySelectorAll('.flex.flex-col.gap-2.min-h-\\[60px\\]').forEach(container => {
            container.removeEventListener('dragover', this.handleContainerDragOver);
            container.removeEventListener('dragleave', this.handleContainerDragLeave);
            container.removeEventListener('drop', this.handleContainerDrop);
            
            container.addEventListener('dragover', (e) => this.handleContainerDragOver(e, container));
            container.addEventListener('dragleave', (e) => this.handleContainerDragLeave(e, container));
            container.addEventListener('drop', (e) => this.handleContainerDrop(e, container));
        });

        document.addEventListener('dragover', e => e.preventDefault());
        document.addEventListener('drop', e => e.preventDefault());
    },
    
    handleRootDragStart(e, card) {
        if (e.target.closest('.nested-item')) {
            e.preventDefault();
            e.stopPropagation();
            return false;
        }
        card.classList.add('dragging');
        this.draggedRootId = card.dataset.id;
        e.dataTransfer.setData('text/plain', 'root-' + card.dataset.id);
        e.dataTransfer.effectAllowed = 'move';
    },
    
    handleRootDragEnd(e, card) {
        card.classList.remove('dragging');
        document.querySelectorAll('.note-card').forEach(c => c.classList.remove('drag-over'));
        this.draggedRootId = null;
    },
    
    handleRootDragOver(e, card) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        if (!card.classList.contains('dragging')) {
            card.classList.add('drag-over');
        }
    },
    
    handleRootDragLeave(e, card) {
        card.classList.remove('drag-over');
    },
    
    handleRootDrop(e, targetCard) {
        e.preventDefault();
        targetCard.classList.remove('drag-over');
        const dragData = e.dataTransfer.getData('text/plain');
        if (!dragData || !dragData.startsWith('root-')) return;

        const draggedId = dragData.replace('root-', '');
        if (draggedId === targetCard.dataset.id) return;

        const draggedIdx = this.notes.findIndex(n => n.id === draggedId);
        const targetIdx = this.notes.findIndex(n => n.id === targetCard.dataset.id);
        if (draggedIdx === -1 || targetIdx === -1) return;

        const [moved] = this.notes.splice(draggedIdx, 1);
        this.notes.splice(targetIdx, 0, moved);
        this.renderCallback();
        this.saveCallback();
    },
    
    handleTaskDragStart(e, task) {
        e.stopPropagation();
        this.draggedTask = task;
        this.sourceRootId = task.dataset.root;
        this.sourceIndex = parseInt(task.dataset.index, 10);
        e.dataTransfer.setData('text/plain', 'task-' + this.sourceRootId + '-' + this.sourceIndex);
        e.dataTransfer.effectAllowed = 'move';
        task.classList.add('dragging');
    },
    
    handleTaskDragEnd(e, task) {
        task.classList.remove('dragging');
        document.querySelectorAll('.flex.flex-col.gap-2.min-h-\\[60px\\]').forEach(c => c.classList.remove('drag-over'));
        this.draggedTask = null;
        this.sourceRootId = null;
    },
    
    handleContainerDragOver(e, container) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        container.classList.add('drag-over');
    },
    
    handleContainerDragLeave(e, container) {
        container.classList.remove('drag-over');
    },
    
    handleContainerDrop(e, targetContainer) {
        e.preventDefault();
        targetContainer.classList.remove('drag-over');
        const dragData = e.dataTransfer.getData('text/plain');
        if (!dragData || !dragData.startsWith('task-')) return;

        const parts = dragData.split('-');
        if (parts.length < 3) return;
        const srcRoot = parts[1];
        const srcIdx = parseInt(parts[2], 10);

        const targetRootId = targetContainer.dataset.rootId;
        if (!targetRootId) return;

        const sourceNote = this.notes.find(n => n.id === srcRoot);
        const targetNote = this.notes.find(n => n.id === targetRootId);
        if (!sourceNote || !targetNote) return;

        if (srcIdx < 0 || srcIdx >= (sourceNote.blocks || []).length) return;
        const block = sourceNote.blocks[srcIdx];
        if (!block || block.type !== 'task') return;

        const [movedTask] = sourceNote.blocks.splice(srcIdx, 1);

        if (targetRootId === srcRoot) {
            // Same card - insert at mouse position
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
            // Different card - append to end
            if (!targetNote.blocks) targetNote.blocks = [];
            targetNote.blocks.push({ type: 'task', value: movedTask.value });
        }

        this.renderCallback();
        this.saveCallback();
    }
};