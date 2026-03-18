<!-- Projects Sidebar - Collapsible -->
<div id="sidebar" class="lg:w-72 shrink-0 transition-all duration-300 ease-in-out">
    <div class="bg-white/80 backdrop-blur-md rounded-2xl border border-white/50 p-5 shadow-lg sticky top-4">
        <div class="flex items-center justify-between mb-4">
            <h2 class="text-sm font-semibold text-stone-600 flex items-center gap-2">
                <i class="fa-regular fa-layer-group text-blue-500"></i>
                <span>your projects</span>
            </h2>
            <div class="flex items-center gap-2">
                <span class="text-xs bg-stone-100 px-2 py-1 rounded-full text-stone-500" id="projectCount">0</span>
                <button id="collapseSidebar" class="lg:hidden w-6 h-6 rounded-full hover:bg-stone-100 flex items-center justify-center">
                    <i class="fa-regular fa-chevron-left text-stone-400"></i>
                </button>
            </div>
        </div>
        
        <div id="projectsList" class="space-y-1.5 max-h-[calc(100vh-280px)] overflow-y-auto pr-1 custom-scrollbar">
            <!-- Projects will be loaded here -->
        </div>
        
        <!-- Import area (hidden by default) -->
        <div id="importArea" class="mt-5 hidden">
            <div class="border-2 border-dashed border-blue-200 bg-blue-50/30 rounded-xl p-5 text-center">
                <i class="fa-regular fa-cloud-arrow-up text-3xl text-blue-400 mb-2"></i>
                <p class="text-xs text-stone-500 mb-3">drop JSON file or click to upload</p>
                <input type="file" id="importFile" accept=".json" class="hidden">
                <button id="selectFileBtn" class="text-xs bg-white px-4 py-2 rounded-lg shadow-sm border border-stone-200 hover:bg-blue-50 transition-colors">
                    <i class="fa-regular fa-folder-open mr-1"></i> select file
                </button>
            </div>
        </div>
    </div>
</div>

<!-- Mobile sidebar overlay -->
<div id="sidebarOverlay" class="fixed inset-0 bg-black/50 hidden lg:hidden z-40"></div>