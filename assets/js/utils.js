// Helper functions
const Utils = {
    // Generate unique ID
    getId: () => Date.now() + '-' + Math.random().toString(36).substring(2, 8),
    
    // Sanitize filename
    sanitizeFilename: (name) => name.replace(/[^a-zA-Z0-9_-]/g, '_'),
    
    // Format date
    formatDate: (timestamp) => {
        const date = new Date(timestamp * 1000);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    },
    
    // Show toast notification (temporary)
    showToast: (message, type = 'success') => {
        const toast = document.createElement('div');
        toast.className = `fixed bottom-4 right-4 px-4 py-2 rounded-lg shadow-lg text-white text-sm animate-fade-in ${
            type === 'success' ? 'bg-emerald-500' : 'bg-rose-500'
        }`;
        toast.innerHTML = `<i class="fa-regular fa-${type === 'success' ? 'circle-check' : 'circle-exclamation'} mr-2"></i>${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    },
    
    // Debounce function
    debounce: (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
};