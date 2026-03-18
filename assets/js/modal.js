// Modal management
const Modal = {
    element: document.getElementById('modal'),
    title: document.getElementById('modalTitle'),
    content: document.getElementById('modalContent'),
    confirmBtn: document.getElementById('modalConfirm'),
    cancelBtn: document.getElementById('modalCancel'),
    closeBtn: document.getElementById('closeModal'),
    
    init() {
        this.cancelBtn.addEventListener('click', () => this.hide());
        this.closeBtn.addEventListener('click', () => this.hide());
        this.element.addEventListener('click', (e) => {
            if (e.target === this.element) this.hide();
        });
    },
    
    show(options = {}) {
        const { title = 'Confirm', message = '', onConfirm = () => {} } = options;
        
        this.title.textContent = title;
        this.content.innerHTML = `<p class="text-stone-600">${message}</p>`;
        
        // Remove previous listeners
        const newConfirm = this.confirmBtn.cloneNode(true);
        this.confirmBtn.parentNode.replaceChild(newConfirm, this.confirmBtn);
        this.confirmBtn = newConfirm;
        
        this.confirmBtn.addEventListener('click', () => {
            onConfirm();
            this.hide();
        });
        
        this.element.classList.remove('hidden');
        this.element.classList.add('flex');
    },
    
    showPrompt(options = {}) {
        const { title = 'Enter name', defaultValue = '', placeholder = '', onConfirm = () => {} } = options;
        
        this.title.textContent = title;
        this.content.innerHTML = `
            <input type="text" id="modalInput" value="${defaultValue}" placeholder="${placeholder}" 
                   class="w-full px-4 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent">
        `;
        
        const input = document.getElementById('modalInput');
        setTimeout(() => input.focus(), 100);
        
        // Remove previous listeners
        const newConfirm = this.confirmBtn.cloneNode(true);
        this.confirmBtn.parentNode.replaceChild(newConfirm, this.confirmBtn);
        this.confirmBtn = newConfirm;
        
        this.confirmBtn.addEventListener('click', () => {
            onConfirm(input.value.trim());
            this.hide();
        });
        
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                onConfirm(input.value.trim());
                this.hide();
            }
        });
        
        this.element.classList.remove('hidden');
        this.element.classList.add('flex');
    },
    
    hide() {
        this.element.classList.add('hidden');
        this.element.classList.remove('flex');
    }
};