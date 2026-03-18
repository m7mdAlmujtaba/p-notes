<!-- Modal Dialog -->
<div id="modal" class="fixed inset-0 bg-black/50 backdrop-blur-sm hidden items-center justify-center z-50">
    <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 transform transition-all">
        <div class="flex items-center justify-between mb-4">
            <h3 id="modalTitle" class="text-lg font-semibold text-stone-800"></h3>
            <button id="closeModal" class="w-8 h-8 rounded-full hover:bg-stone-100 flex items-center justify-center transition-colors">
                <i class="fa-regular fa-xmark text-stone-500"></i>
            </button>
        </div>
        <div id="modalContent" class="mb-6"></div>
        <div class="flex justify-end gap-3">
            <button id="modalCancel" class="px-4 py-2 text-sm text-stone-600 hover:bg-stone-100 rounded-lg transition-colors">cancel</button>
            <button id="modalConfirm" class="px-4 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">confirm</button>
        </div>
    </div>
</div>