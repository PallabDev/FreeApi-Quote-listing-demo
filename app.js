document.addEventListener('DOMContentLoaded', () => {
    const API_BASE_URL = 'https://api.freeapi.app/api/v1/public/quotes';
    
    // DOM Elements
    const quotesContainer = document.getElementById('quotes-container');
    const paginationContainer = document.getElementById('pagination');
    const loadingIndicator = document.getElementById('loading-indicator');
    
    // Modal Elements
    const modal = document.getElementById('quote-modal');
    const closeModalBtn = document.getElementById('close-modal');
    const modalQuoteContent = document.getElementById('modal-quote-content');
    const modalQuoteAuthor = document.getElementById('modal-quote-author');
    const modalQuoteTags = document.getElementById('modal-quote-tags');
    const modalQuoteDate = document.getElementById('modal-quote-date');
    const modalQuoteId = document.getElementById('modal-quote-id');
    const copyQuoteBtn = document.getElementById('copy-quote-btn');
    
    // State
    let currentPage = 1;
    let totalPages = 1;
    let currentQuotes = [];
    let isFetching = false;

    // Initialize App
    fetchQuotes(currentPage);

    // Fetch Quotes from API
    async function fetchQuotes(page) {
        if (isFetching) return;
        isFetching = true;
        
        showLoading(true);
        quotesContainer.innerHTML = '';
        
        try {
            const response = await fetch(`${API_BASE_URL}?page=${page}&limit=12`);
            const data = await response.json();
            
            if (data.success && data.data) {
                currentQuotes = data.data.data;
                currentPage = data.data.page;
                totalPages = data.data.totalPages;
                
                renderQuotes(currentQuotes);
                renderPagination(currentPage, totalPages);
            } else {
                showError('Failed to fetch quotes. Please try again later.');
            }
        } catch (error) {
            console.error('Error fetching quotes:', error);
            showError('An error occurred while fetching quotes.');
        } finally {
            showLoading(false);
            isFetching = false;
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    // Render Quotes to the DOM
    function renderQuotes(quotes) {
        if (!quotes || quotes.length === 0) {
            quotesContainer.innerHTML = '<div class="col-span-full text-center py-10 text-gray-500">No quotes found.</div>';
            return;
        }

        const quotesHtml = quotes.map((quote, index) => {
            const tagsHtml = quote.tags.slice(0, 3).map(tag => 
                `<span class="text-xs font-medium bg-dark-900 border border-dark-700 text-gray-400 px-2 py-1 rounded quote-tag">${tag}</span>`
            ).join('');
            
            return `
                <div class="quote-card bg-dark-800/80 border border-dark-700 rounded p-6 flex flex-col h-full cursor-pointer group" data-index="${index}">
                    <div class="mb-4 text-dark-600 quote-icon">
                        <i class="ph-fill ph-quotes text-2xl"></i>
                    </div>
                    <p class="text-gray-200 text-lg leading-relaxed flex-grow font-medium">"${quote.content}"</p>
                    
                    <div class="mt-6 pt-4 border-t border-dark-700 flex justify-between items-end">
                        <div>
                            <p class="text-accent-400 font-semibold mb-2 text-sm">${quote.author}</p>
                            <div class="flex flex-wrap gap-1.5">
                                ${tagsHtml}
                                ${quote.tags.length > 3 ? `<span class="text-xs font-medium text-gray-500 px-1 py-1 rounded">+${quote.tags.length - 3}</span>` : ''}
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        quotesContainer.innerHTML = quotesHtml;

        // Add event listeners to newly rendered cards
        document.querySelectorAll('.quote-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const index = card.getAttribute('data-index');
                openModal(currentQuotes[index]);
            });
        });
    }

    // Render Pagination Controls
    function renderPagination(current, total) {
        if (total <= 1) {
            paginationContainer.innerHTML = '';
            return;
        }

        let paginationHtml = '';
        
        // First & Prev buttons
        paginationHtml += `
            <button class="pagination-btn flex items-center justify-center w-10 h-10 rounded border border-dark-700 bg-dark-800 text-gray-400 focus:outline-none focus:ring-2 focus:ring-accent-500" 
                    ${current === 1 ? 'disabled' : ''} data-page="1" aria-label="First page">
                <i class="ph ph-caret-double-left"></i>
            </button>
            <button class="pagination-btn flex items-center justify-center w-10 h-10 rounded border border-dark-700 bg-dark-800 text-gray-400 mr-2 focus:outline-none focus:ring-2 focus:ring-accent-500" 
                    ${current === 1 ? 'disabled' : ''} data-page="${current - 1}" aria-label="Previous page">
                <i class="ph ph-caret-left"></i>
            </button>
        `;

        // Calculate visible page range
        let startPage = Math.max(1, current - 2);
        let endPage = Math.min(total, startPage + 4);
        
        if (endPage - startPage < 4) {
            startPage = Math.max(1, endPage - 4);
        }

        // Page numbers
        for (let i = startPage; i <= endPage; i++) {
            const isActive = i === current;
            paginationHtml += `
                <button class="pagination-btn w-10 h-10 rounded border border-dark-700 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-accent-500 ${isActive ? 'active bg-accent-500 text-white border-accent-500' : 'bg-dark-800 text-gray-400'}" 
                        data-page="${i}">
                    ${i}
                </button>
            `;
        }

        // Next & Last buttons
        paginationHtml += `
            <button class="pagination-btn flex items-center justify-center w-10 h-10 rounded border border-dark-700 bg-dark-800 text-gray-400 ml-2 focus:outline-none focus:ring-2 focus:ring-accent-500" 
                    ${current === total ? 'disabled' : ''} data-page="${current + 1}" aria-label="Next page">
                <i class="ph ph-caret-right"></i>
            </button>
            <button class="pagination-btn flex items-center justify-center w-10 h-10 rounded border border-dark-700 bg-dark-800 text-gray-400 focus:outline-none focus:ring-2 focus:ring-accent-500" 
                    ${current === total ? 'disabled' : ''} data-page="${total}" aria-label="Last page">
                <i class="ph ph-caret-double-right"></i>
            </button>
        `;

        paginationContainer.innerHTML = paginationHtml;

        // Add event listeners to pagination buttons
        document.querySelectorAll('.pagination-btn:not(:disabled)').forEach(btn => {
            btn.addEventListener('click', () => {
                const targetPage = parseInt(btn.getAttribute('data-page'));
                if (targetPage !== current && targetPage > 0 && targetPage <= total) {
                    fetchQuotes(targetPage);
                }
            });
        });
    }

    // Modal Logic
    function openModal(quote) {
        modalQuoteContent.textContent = `"${quote.content}"`;
        modalQuoteAuthor.textContent = quote.author;
        
        if (quote.tags && quote.tags.length > 0) {
            modalQuoteTags.innerHTML = quote.tags.map(tag => 
                `<span class="text-xs font-medium bg-dark-700 text-gray-300 px-2 py-1 rounded">${tag}</span>`
            ).join('');
        } else {
            modalQuoteTags.innerHTML = '';
        }
        
        // Format date if available
        let dateStr = 'Unknown';
        if (quote.dateAdded) {
            const d = new Date(quote.dateAdded);
            dateStr = d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
        }
        modalQuoteDate.textContent = dateStr;
        modalQuoteId.textContent = quote.id || 'N/A';
        
        // Update copy button state
        resetCopyButton();

        // Show modal
        modal.classList.add('active');
        document.body.classList.add('modal-open');
    }

    function closeModalHandler() {
        modal.classList.remove('active');
        document.body.classList.remove('modal-open');
    }

    // Copy to clipboard
    copyQuoteBtn.addEventListener('click', async () => {
        const textToCopy = `${modalQuoteContent.textContent} - ${modalQuoteAuthor.textContent}`;
        try {
            await navigator.clipboard.writeText(textToCopy);
            
            // Visual feedback
            const originalHtml = copyQuoteBtn.innerHTML;
            copyQuoteBtn.innerHTML = '<i class="ph ph-check text-green-400"></i><span class="text-green-400">Copied!</span>';
            copyQuoteBtn.classList.remove('bg-dark-700', 'hover:bg-dark-600');
            copyQuoteBtn.classList.add('bg-dark-800', 'border', 'border-green-500/30');
            
            setTimeout(() => {
                resetCopyButton(originalHtml);
            }, 2000);
        } catch (err) {
            console.error('Failed to copy text: ', err);
        }
    });

    function resetCopyButton(html = null) {
        if (html) {
            copyQuoteBtn.innerHTML = html;
        } else {
            copyQuoteBtn.innerHTML = '<i class="ph ph-copy"></i><span>Copy Quote</span>';
        }
        copyQuoteBtn.classList.add('bg-dark-700', 'hover:bg-dark-600');
        copyQuoteBtn.classList.remove('bg-dark-800', 'border', 'border-green-500/30');
    }

    // Event Listeners for Modal Closing
    closeModalBtn.addEventListener('click', closeModalHandler);
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModalHandler();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModalHandler();
        }
    });

    // Helpers
    function showLoading(show) {
        if (show) {
            loadingIndicator.classList.remove('hidden');
            quotesContainer.classList.add('hidden');
            paginationContainer.parentElement.classList.add('hidden');
        } else {
            loadingIndicator.classList.add('hidden');
            quotesContainer.classList.remove('hidden');
            paginationContainer.parentElement.classList.remove('hidden');
        }
    }

    function showError(message) {
        quotesContainer.innerHTML = `
            <div class="col-span-full flex flex-col items-center justify-center py-16 text-center">
                <div class="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-4">
                    <i class="ph ph-warning-circle text-3xl text-red-400"></i>
                </div>
                <p class="text-red-400 mb-4">${message}</p>
                <button onclick="window.location.reload()" class="px-4 py-2 bg-dark-800 hover:bg-dark-700 border border-dark-700 rounded text-sm text-white transition-colors">
                    Try Again
                </button>
            </div>
        `;
        quotesContainer.classList.remove('hidden');
    }
});
