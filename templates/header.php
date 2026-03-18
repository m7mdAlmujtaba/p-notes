<!-- Header with glass morphism -->
<div class="flex items-center justify-between mb-8 bg-white/70 backdrop-blur-lg rounded-2xl p-4 shadow-sm border border-white/20">
    <div class="flex items-center gap-3">
        <div class="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
            <span class="text-white font-bold text-2xl">P</span>
        </div>
        <div>
            <h1 class="text-2xl font-light tracking-tight text-stone-800">P<span class="font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">-Notes</span></h1>
            <p class="text-xs text-stone-500">smart project boards</p>
        </div>
    </div>
    <div class="flex gap-3">
        <button id="newBoardBtn" class="group bg-white hover:bg-blue-50 text-stone-700 hover:text-blue-600 text-sm px-5 py-2.5 rounded-xl shadow-sm border border-stone-200/70 flex items-center gap-2 transition-all duration-200 hover:shadow-md">
            <i class="fa-regular fa-folder-open text-blue-500 group-hover:scale-110 transition-transform"></i>
            <span>new project</span>
        </button>
        <button id="importBoardBtn" class="group bg-white hover:bg-emerald-50 text-stone-700 hover:text-emerald-600 text-sm px-5 py-2.5 rounded-xl shadow-sm border border-stone-200/70 flex items-center gap-2 transition-all duration-200 hover:shadow-md">
            <i class="fa-regular fa-file-import text-emerald-500 group-hover:scale-110 transition-transform"></i>
            <span>import</span>
        </button>
        <button id="toggleSidebarBtn" class="lg:hidden w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-stone-200/70 hover:bg-stone-50">
            <i class="fa-regular fa-bars text-stone-600"></i>
        </button>
    </div>
</div>