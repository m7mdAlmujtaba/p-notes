<!-- Task Item Template -->
<template id="taskTemplate">
    <div class="nested-item group flex items-center gap-2 p-2.5 pl-3 bg-white rounded-xl border border-stone-200 shadow-sm hover:shadow-md transition-all hover:border-blue-200" draggable="true">
        <i class="fa-regular fa-circle-dot text-xs text-stone-300 group-hover:text-blue-500"></i>
        <span class="task-text text-sm text-stone-700 flex-1 truncate">task</span>
        <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <i class="fa-regular fa-pen-to-square text-stone-300 hover:text-blue-500 text-xs cursor-pointer edit-task"></i>
            <i class="fa-regular fa-trash-can text-stone-300 hover:text-rose-500 text-xs cursor-pointer delete-task"></i>
        </div>
    </div>
</template>

<!-- Text Block Template -->
<template id="textTemplate">
    <div class="text-block group flex items-start gap-2 p-1.5 pl-2 text-stone-700 text-sm rounded-lg hover:bg-stone-50/50 transition">
        <i class="fa-regular fa-note-sticky text-stone-300 text-xs mt-1"></i>
        <span class="flex-1 editable-text px-1 py-0.5 rounded outline-none" contenteditable="true"></span>
        <button class="opacity-0 group-hover:opacity-100 transition-opacity">
            <i class="fa-regular fa-trash-can text-stone-300 hover:text-rose-500 text-xs delete-block"></i>
        </button>
    </div>
</template>

<!-- Note Card Template -->
<template id="noteCardTemplate">
    <div class="note-card bg-white/90 backdrop-blur-sm rounded-2xl border border-stone-200/60 p-5 shadow-sm hover:shadow-md transition-all" draggable="true">
        <div class="flex items-center justify-between mb-3">
            <div class="w-6 h-6 bg-gradient-to-br from-stone-100 to-stone-200 rounded-lg flex items-center justify-center">
                <i class="fa-regular fa-grip-lines text-stone-400 text-xs"></i>
            </div>
            <button class="w-6 h-6 rounded-lg hover:bg-rose-50 flex items-center justify-center transition-colors group delete-root">
                <i class="fa-regular fa-trash-can text-stone-400 group-hover:text-rose-500 text-xs"></i>
            </button>
        </div>
        <div class="blocks-container flex flex-col gap-2 min-h-[60px] mb-2"></div>
        <div class="mt-3 flex flex-wrap gap-2 items-center border-t border-stone-100 pt-3">
            <button class="add-text-btn text-xs bg-stone-50 hover:bg-stone-100 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors">
                <i class="fa-regular fa-note-sticky text-stone-500"></i><span>text</span>
            </button>
            <button class="add-task-btn text-xs bg-stone-50 hover:bg-stone-100 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors">
                <i class="fa-regular fa-rectangle-list text-stone-500"></i><span>task</span>
            </button>
        </div>
    </div>
</template>

<!-- Project Item Template -->
<template id="projectItemTemplate">
    <div class="board-item group flex items-center justify-between p-2.5 rounded-xl cursor-pointer">
        <div class="flex items-center gap-2.5 truncate flex-1">
            <i class="fa-regular fa-file-lines text-stone-400"></i>
            <div class="flex-1 truncate">
                <div class="text-sm font-medium truncate project-name"></div>
                <div class="text-xs text-stone-400 project-meta"></div>
            </div>
        </div>
        <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <i class="fa-regular fa-pen-to-square text-stone-400 hover:text-blue-500 text-sm p-1.5 rounded-lg hover:bg-blue-50 cursor-pointer edit-project" title="Rename"></i>
            <i class="fa-regular fa-trash-can text-stone-400 hover:text-rose-500 text-sm p-1.5 rounded-lg hover:bg-rose-50 cursor-pointer delete-project" title="Delete"></i>
        </div>
    </div>
</template>