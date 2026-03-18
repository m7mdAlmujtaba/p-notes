// Card creation and management
const Cards = {
    // Create a note card
    createCard(note, notes, renderCallback, saveCallback) {
        const card = document.createElement('div');
        card.className = 'note-card bg-white/90 backdrop-blur-sm rounded-2xl border border-stone-200/60 p-5 shadow-sm hover:shadow-md transition-all';
        card.dataset.id = note.id;
        card.setAttribute('draggable', 'true');

        const header = this.createHeader(note.id, notes, renderCallback, saveCallback);
        const blocksDiv = this.createBlocksContainer(note, notes, renderCallback, saveCallback);
        const footer = this.createFooter(note.id, notes, renderCallback, saveCallback);

        card.appendChild(header);
        card.appendChild(blocksDiv);
        card.appendChild(footer);

        return card;
    },

    createHeader(noteId, notes, renderCallback, saveCallback) {
        const header = document.createElement('div');
        header.className = 'flex items-center justify-between mb-3';
        
        const leftIcon = document.createElement('div');
        leftIcon.className = 'w-6 h-6 bg-gradient-to-br from-stone-100 to-stone-200 rounded-lg flex items-center justify-center';
        leftIcon.innerHTML = '<i class="fa-regular fa-grip-lines text-stone-400 text-xs"></i>';
        
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'w-6 h-6 rounded-lg hover:bg-rose-50 flex items-center justify-center transition-colors group';
        deleteBtn.innerHTML = '<i class="fa-regular fa-trash-can text-stone-400 group-hover:text-rose-500 text-xs"></i>';
        
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            Modal.show({
                title: 'Delete note',
                message: 'Are you sure you want to delete this note?',
                onConfirm: () => {
                    const index = notes.findIndex(n => n.id === noteId);
                    if (index !== -1) {
                        notes.splice(index, 1);
                        renderCallback();
                        saveCallback();
                        Utils.showToast('Note deleted');
                    }
                }
            });
        });

        header.appendChild(leftIcon);
        header.appendChild(deleteBtn);
        return header;
    },

    createBlocksContainer(note, notes, renderCallback, saveCallback) {
        const container = document.createElement('div');
        container.className = 'flex flex-col gap-2 min-h-[60px] mb-2';
        container.dataset.rootId = note.id;

        if (note.blocks && Array.isArray(note.blocks)) {
            note.blocks.forEach((block, index) => {
                if (block.type === 'text') {
                    container.appendChild(this.createTextElement(block.value, note.id, index, notes, renderCallback, saveCallback));
                } else {
                    container.appendChild(this.createTaskElement(block.value, note.id, index, notes, renderCallback, saveCallback));
                }
            });
        }

        return container;
    },

    createFooter(noteId, notes, renderCallback, saveCallback) {
        const footer = document.createElement('div');
        footer.className = 'mt-3 flex flex-wrap gap-2 items-center border-t border-stone-100 pt-3';

        const addTextBtn = document.createElement('button');
        addTextBtn.className = 'text-xs bg-stone-50 hover:bg-stone-100 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors';
        addTextBtn.innerHTML = '<i class="fa-regular fa-note-sticky text-stone-500"></i><span>text</span>';

        const addTaskBtn = document.createElement('button');
        addTaskBtn.className = 'text-xs bg-stone-50 hover:bg-stone-100 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors';
        addTaskBtn.innerHTML = '<i class="fa-regular fa-rectangle-list text-stone-500"></i><span>task</span>';

        addTextBtn.addEventListener('click', () => {
            const targetNote = notes.find(n => n.id === noteId);
            if (targetNote) {
                if (!targetNote.blocks) targetNote.blocks = [];
                targetNote.blocks.push({ type: 'text', value: 'new note 📝' });
                renderCallback();
                saveCallback();
            }
        });

        addTaskBtn.addEventListener('click', () => {
            const targetNote = notes.find(n => n.id === noteId);
            if (targetNote) {
                if (!targetNote.blocks) targetNote.blocks = [];
                targetNote.blocks.push({ type: 'task', value: 'new task' });
                renderCallback();
                saveCallback();
            }
        });

        footer.appendChild(addTextBtn);
        footer.appendChild(addTaskBtn);
        return footer;
    },

    createTextElement(text, rootId, idx, notes, renderCallback, saveCallback) {
        const container = document.createElement('div');
        container.className = 'text-block group flex items-start gap-2 p-1.5 pl-2 text-stone-700 text-sm rounded-lg hover:bg-stone-50/50 transition';
        container.dataset.root = rootId;
        container.dataset.index = idx;
        container.dataset.type = 'text';

        const icon = document.createElement('i');
        icon.className = 'fa-regular fa-note-sticky text-stone-300 text-xs mt-1';

        const contentSpan = document.createElement('span');
        contentSpan.className = 'flex-1 editable-text px-1 py-0.5 rounded outline-none';
        contentSpan.contentEditable = 'true';
        contentSpan.innerText = text || '';

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'opacity-0 group-hover:opacity-100 transition-opacity';
        deleteBtn.innerHTML = '<i class="fa-regular fa-trash-can text-stone-300 hover:text-rose-500 text-xs"></i>';

        contentSpan.addEventListener('blur', () => {
            const newVal = contentSpan.innerText.trim() || ' ';
            const note = notes.find(n => n.id === rootId);
            if (note && note.blocks && note.blocks[idx]) {
                note.blocks[idx].value = newVal;
                saveCallback();
            }
        });

        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const note = notes.find(n => n.id === rootId);
            if (note && note.blocks && note.blocks[idx]) {
                note.blocks.splice(idx, 1);
                renderCallback();
                saveCallback();
            }
        });

        container.appendChild(icon);
        container.appendChild(contentSpan);
        container.appendChild(deleteBtn);
        return container;
    },

    createTaskElement(text, rootId, idx, notes, renderCallback, saveCallback) {
        const template = document.getElementById('taskTemplate');
        if (!template) return document.createElement('div');

        const fragment = template.content.cloneNode(true);
        const taskDiv = fragment.querySelector('.nested-item');
        if (!taskDiv) return document.createElement('div');

        const taskSpan = taskDiv.querySelector('.task-text');
        taskSpan.textContent = text || 'task';
        
        taskDiv.dataset.root = rootId;
        taskDiv.dataset.index = idx;
        taskDiv.dataset.type = 'task';

        // Delete handler
        const deleteBtn = taskDiv.querySelector('.delete-task');
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const note = notes.find(n => n.id === rootId);
            if (note && note.blocks && note.blocks[idx]) {
                note.blocks.splice(idx, 1);
                renderCallback();
                saveCallback();
            }
        });

        // Edit handler (make text editable on click)
        const editBtn = taskDiv.querySelector('.edit-task');
        editBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            taskSpan.contentEditable = 'true';
            taskSpan.focus();
        });

        // Save on blur
        taskSpan.addEventListener('blur', () => {
            taskSpan.contentEditable = 'false';
            const newVal = taskSpan.innerText.trim() || 'task';
            const note = notes.find(n => n.id === rootId);
            if (note && note.blocks && note.blocks[idx]) {
                note.blocks[idx].value = newVal;
                saveCallback();
            }
        });

        // Save on Enter
        taskSpan.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                taskSpan.blur();
            }
        });

        return taskDiv;
    }
};