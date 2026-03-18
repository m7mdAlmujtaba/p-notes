// Template management
const Templates = {
    // Render a project item
    renderProjectItem(board, isActive, handlers) {
        const template = document.getElementById('projectItemTemplate');
        if (!template) return '';
        
        const clone = template.content.cloneNode(true);
        const item = clone.querySelector('.board-item');
        
        if (isActive) {
            item.classList.add('active');
        }
        
        item.dataset.board = board.filename;
        
        // Set content
        clone.querySelector('.project-name').textContent = board.name.replace(/_\d+$/, '');
        clone.querySelector('.project-meta').textContent = `${board.noteCount || 0} notes · ${Utils.formatDate(board.modified)}`;
        
        // Add click handler for loading
        item.addEventListener('click', (e) => {
            if (!e.target.closest('.edit-project') && !e.target.closest('.delete-project')) {
                handlers.onLoad(board.filename);
            }
        });
        
        // Edit handler
        clone.querySelector('.edit-project').addEventListener('click', (e) => {
            e.stopPropagation();
            handlers.onRename(board.filename, board.name.replace(/_\d+$/, ''));
        });
        
        // Delete handler
        clone.querySelector('.delete-project').addEventListener('click', (e) => {
            e.stopPropagation();
            handlers.onDelete(board.filename, e);
        });
        
        return clone;
    },
    
    // Create a note card using template
    createNoteCard(note, notes, renderCallback, saveCallback) {
        const template = document.getElementById('noteCardTemplate');
        if (!template) return null;
        
        const clone = template.content.cloneNode(true);
        const card = clone.querySelector('.note-card');
        card.dataset.id = note.id;
        
        const blocksContainer = card.querySelector('.blocks-container');
        blocksContainer.dataset.rootId = note.id;
        
        // Add blocks
        if (note.blocks && Array.isArray(note.blocks)) {
            note.blocks.forEach((block, index) => {
                if (block.type === 'text') {
                    blocksContainer.appendChild(
                        Templates.createTextBlock(block.value, note.id, index, notes, renderCallback, saveCallback)
                    );
                } else {
                    blocksContainer.appendChild(
                        Templates.createTaskBlock(block.value, note.id, index, notes, renderCallback, saveCallback)
                    );
                }
            });
        }
        
        // Add event listeners
        card.querySelector('.delete-root').addEventListener('click', (e) => {
            e.stopPropagation();
            Modal.show({
                title: 'Delete note',
                message: 'Are you sure you want to delete this note?',
                onConfirm: () => {
                    const index = notes.findIndex(n => n.id === note.id);
                    if (index !== -1) {
                        notes.splice(index, 1);
                        renderCallback();
                        saveCallback();
                        Utils.showToast('Note deleted');
                    }
                }
            });
        });
        
        card.querySelector('.add-text-btn').addEventListener('click', () => {
            const targetNote = notes.find(n => n.id === note.id);
            if (targetNote) {
                if (!targetNote.blocks) targetNote.blocks = [];
                targetNote.blocks.push({ type: 'text', value: 'new note 📝' });
                renderCallback();
                saveCallback();
            }
        });
        
        card.querySelector('.add-task-btn').addEventListener('click', () => {
            const targetNote = notes.find(n => n.id === note.id);
            if (targetNote) {
                if (!targetNote.blocks) targetNote.blocks = [];
                targetNote.blocks.push({ type: 'task', value: 'new task' });
                renderCallback();
                saveCallback();
            }
        });
        
        return card;
    },
    
    // Create a text block
    createTextBlock(text, rootId, idx, notes, renderCallback, saveCallback) {
        const template = document.getElementById('textTemplate');
        if (!template) return null;
        
        const clone = template.content.cloneNode(true);
        const block = clone.querySelector('.text-block');
        const span = block.querySelector('span');
        
        block.dataset.root = rootId;
        block.dataset.index = idx;
        block.dataset.type = 'text';
        span.textContent = text || '';
        
        span.addEventListener('blur', () => {
            const newVal = span.innerText.trim() || ' ';
            const note = notes.find(n => n.id === rootId);
            if (note && note.blocks && note.blocks[idx]) {
                note.blocks[idx].value = newVal;
                saveCallback();
            }
        });
        
        clone.querySelector('.delete-block').addEventListener('click', (e) => {
            e.stopPropagation();
            const note = notes.find(n => n.id === rootId);
            if (note && note.blocks && note.blocks[idx]) {
                note.blocks.splice(idx, 1);
                renderCallback();
                saveCallback();
            }
        });
        
        return block;
    },
    
    // Create a task block
    createTaskBlock(text, rootId, idx, notes, renderCallback, saveCallback) {
        const template = document.getElementById('taskTemplate');
        if (!template) return null;
        
        const clone = template.content.cloneNode(true);
        const task = clone.querySelector('.nested-item');
        const span = task.querySelector('.task-text');
        
        task.dataset.root = rootId;
        task.dataset.index = idx;
        task.dataset.type = 'task';
        span.textContent = text || 'task';
        
        // Delete handler
        clone.querySelector('.delete-task').addEventListener('click', (e) => {
            e.stopPropagation();
            const note = notes.find(n => n.id === rootId);
            if (note && note.blocks && note.blocks[idx]) {
                note.blocks.splice(idx, 1);
                renderCallback();
                saveCallback();
            }
        });
        
        // Edit handler
        clone.querySelector('.edit-task').addEventListener('click', (e) => {
            e.stopPropagation();
            span.contentEditable = 'true';
            span.focus();
        });
        
        // Save on blur
        span.addEventListener('blur', () => {
            span.contentEditable = 'false';
            const newVal = span.innerText.trim() || 'task';
            const note = notes.find(n => n.id === rootId);
            if (note && note.blocks && note.blocks[idx]) {
                note.blocks[idx].value = newVal;
                saveCallback();
            }
        });
        
        span.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                span.blur();
            }
        });
        
        return task;
    }
};