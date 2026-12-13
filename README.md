<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Directory &amp; Sub-Page Explorer</title>
    <!-- Load Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Load Google Font: Inter -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <!-- Load Lucide Icons -->
    <script src="https://unpkg.com/lucide@latest"></script>
</head>
<body class="bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-['Inter',sans-serif] min-h-screen flex flex-col">

    <!-- Main Content -->
    <main class="max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 flex-1 space-y-6">
        <!-- Search & View Controls -->
        <section class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="relative flex-1 max-w-md">
                <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"></i>
                <input id="search-input" type="text" placeholder="Filter folders or sub-pages..." class="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>

            <div class="flex items-center justify-between sm:justify-end gap-3">
                <span id="count-summary" class="text-xs font-medium text-slate-500 dark:text-slate-400">0 folders • 0 sub-pages</span>
                <button id="btn-toggle-view" type="button" class="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer">
                    <i data-lucide="layout-grid" class="w-3.5 h-3.5"></i>
                    <span id="view-mode-label">Grid View</span>
                </button>
            </div>
        </section>

        <!-- Folders Grid / List -->
        <section id="folders-container" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"></section>

        <!-- Empty Search State -->
        <section id="empty-state" class="hidden bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-10 text-center space-y-4">
            <div class="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 mx-auto flex items-center justify-center">
                <i data-lucide="search-x" class="w-6 h-6"></i>
            </div>
            <div class="space-y-1 max-w-md mx-auto">
                <h3 class="text-base font-semibold">No Matching Folders</h3>
                <p class="text-sm text-slate-500 dark:text-slate-400">
                    No folders or sub-pages match your search filter.
                </p>
            </div>
            <div>
                <button id="btn-clear-search" type="button" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white transition cursor-pointer">
                    <span>Clear Search</span>
                </button>
            </div>
        </section>
    </main>

    <script>
        // Hardcoded Directory Findings
        window.__PRELOADED_DIRECTORY_DATA__ = {
            "generatedAt": "2026-12-11T07:02:16.384Z",
            "source": "file:///S:/DESKTOP/Sites/",
            "totalFolders": 5,
            "totalPages": 5,
            "folders": [
                {
                    "name": "BW_Sports_Ticker",
                    "displayName": "BW Sports Ticker",
                    "path": "./BW_Sports_Ticker/",
                    "pages": [
                        {
                            "title": "LivePulse Sports Scoreboard",
                            "filename": "index.html",
                            "href": "./BW_Sports_Ticker/"
                        }
                    ]
                },
                {
                    "name": "conan_exiles_enhanced_ini_editor",
                    "displayName": "Conan Exiles Enhanced Ini Editor",
                    "path": "./conan_exiles_enhanced_ini_editor/",
                    "pages": [
                        {
                            "title": "Conan Exiles Enhanced — INI Configuration Editor",
                            "filename": "index.html",
                            "href": "./conan_exiles_enhanced_ini_editor/"
                        }
                    ]
                },
                {
                    "name": "discord_colored_text_generator",
                    "displayName": "Discord Colored Text Generator",
                    "path": "./discord_colored_text_generator/",
                    "pages": [
                        {
                            "title": "Discord Colored Text Generator",
                            "filename": "index.html",
                            "href": "./discord_colored_text_generator/"
                        }
                    ]
                },
                {
                    "name": "the_exiled_conquorer",
                    "displayName": "The Exiled Conquorer",
                    "path": "./the_exiled_conquorer/",
                    "pages": [
                        {
                            "title": "THE EXILED CONQUEROR",
                            "filename": "index.html",
                            "href": "./the_exiled_conquorer/"
                        }
                    ]
                },
                {
                    "name": "WoV_Guide",
                    "displayName": "WoV Guide",
                    "path": "./WoV_Guide/",
                    "pages": [
                        {
                            "title": "Wings of Valhalla — Comprehensive Mod Guide",
                            "filename": "index.html",
                            "href": "./WoV_Guide/"
                        }
                    ]
                }
            ]
        };

        // Application State
        const state = {
            folders: window.__PRELOADED_DIRECTORY_DATA__.folders || [],
            searchQuery: '',
            viewMode: 'grid'
        };

        // DOM Elements
        const els = {
            searchInput: document.getElementById('search-input'),
            btnClearSearch: document.getElementById('btn-clear-search'),
            countSummary: document.getElementById('count-summary'),
            btnToggleView: document.getElementById('btn-toggle-view'),
            viewModeLabel: document.getElementById('view-mode-label'),
            foldersContainer: document.getElementById('folders-container'),
            emptyState: document.getElementById('empty-state')
        };

        // Helper: Escape HTML to prevent XSS when rendering titles/paths
        function escapeHtml(str) {
            return String(str)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        }

        // Resolve link target: web servers auto-load index.html at ./folder/, while file:// needs ./folder/index.html
        function resolveTargetHref(folderName, filename = 'index.html') {
            const isLocalFile = window.location.protocol === 'file:';
            const cleanBase = `./${encodeURIComponent(folderName)}/`;
            if (isLocalFile) {
                return `${cleanBase}${encodeURIComponent(filename)}`;
            }
            return filename === 'index.html' ? cleanBase : `${cleanBase}${encodeURIComponent(filename)}`;
        }

        // Render hardcoded folders and sub-page links
        function renderFolders() {
            if (!els.foldersContainer) return;
            const query = state.searchQuery.trim().toLowerCase();

            const filtered = state.folders
                .map((folder) => {
                    const folderMatches =
                        folder.name.toLowerCase().includes(query) ||
                        folder.displayName.toLowerCase().includes(query);

                    const matchingPages = folder.pages.filter(
                        (p) =>
                            folderMatches ||
                            p.title.toLowerCase().includes(query) ||
                            p.filename.toLowerCase().includes(query)
                    );

                    return { ...folder, pages: matchingPages };
                })
                .filter((folder) => folder.pages.length > 0 || (!query && folder.name.toLowerCase().includes(query)));

            const totalPages = filtered.reduce((acc, f) => acc + f.pages.length, 0);
            if (els.countSummary) {
                els.countSummary.textContent = `${filtered.length} folder${filtered.length === 1 ? '' : 's'} • ${totalPages} sub-page${totalPages === 1 ? '' : 's'}`;
            }

            if (els.viewModeLabel) {
                els.viewModeLabel.textContent = state.viewMode === 'grid' ? 'Grid View' : 'List View';
            }

            if (state.viewMode === 'grid') {
                els.foldersContainer.className = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5';
            } else {
                els.foldersContainer.className = 'flex flex-col gap-4';
            }

            if (filtered.length === 0) {
                els.foldersContainer.innerHTML = '';
                if (els.emptyState) els.emptyState.classList.remove('hidden');
                return;
            }

            if (els.emptyState) els.emptyState.classList.add('hidden');

            els.foldersContainer.innerHTML = filtered
                .map((folder) => {
                    const folderHref = resolveTargetHref(folder.name, 'index.html');
                    const pagesHtml = folder.pages
                        .map((page) => {
                            const displayHref = `./${folder.name}/`;
                            const actualHref = resolveTargetHref(folder.name, page.filename || 'index.html');
                            return `
                                <a href="${escapeHtml(actualHref)}" class="group flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 border border-slate-200/70 dark:border-slate-700/70 hover:border-indigo-300 dark:hover:border-indigo-700 transition">
                                    <div class="min-w-0 flex-1">
                                        <div class="text-sm font-semibold text-slate-800 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate">
                                            ${escapeHtml(page.title || page.filename)}
                                        </div>
                                        <div class="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                            ${escapeHtml(displayHref)}
                                        </div>
                                    </div>
                                    <i data-lucide="arrow-up-right" class="w-4 h-4 text-slate-400 group-hover:text-indigo-500 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"></i>
                                </a>
                            `;
                        })
                        .join('');

                    return `
                        <article class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-sm hover:shadow-md transition">
                            <div class="space-y-3">
                                <div class="flex items-start justify-between gap-2">
                                    <a href="${escapeHtml(folderHref)}" class="flex items-center gap-2.5 group min-w-0">
                                        <div class="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 shrink-0">
                                            <i data-lucide="folder" class="w-5 h-5"></i>
                                        </div>
                                        <div class="min-w-0">
                                            <h3 class="text-base font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate">
                                                ${escapeHtml(folder.displayName)}
                                            </h3>
                                            <p class="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                                                ./${escapeHtml(folder.name)}
                                            </p>
                                        </div>
                                    </a>
                                    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">
                                        ${folder.pages.length} page${folder.pages.length === 1 ? '' : 's'}
                                    </span>
                                </div>

                                <div class="space-y-2 pt-1">
                                    ${pagesHtml}
                                </div>
                            </div>
                        </article>
                    `;
                })
                .join('');

            if (window.lucide) {
                lucide.createIcons();
            }
        }

        if (els.searchInput) {
            els.searchInput.addEventListener('input', (e) => {
                state.searchQuery = e.target.value;
                renderFolders();
            });
        }

        if (els.btnClearSearch) {
            els.btnClearSearch.addEventListener('click', () => {
                state.searchQuery = '';
                if (els.searchInput) els.searchInput.value = '';
                renderFolders();  
            });
        }

        if (els.btnToggleView) {
            els.btnToggleView.addEventListener('click', () => {
                state.viewMode = state.viewMode === 'grid' ? 'list' : 'grid';
                renderFolders();
            });
        }

        // Initialize UI immediately
        lucide.createIcons();
        renderFolders();
    </script>
</body>
</html>
</html>
