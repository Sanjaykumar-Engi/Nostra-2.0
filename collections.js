import { products } from './products.js';

document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('collections-grid');
    const noResults = document.getElementById('no-results-msg');
    const productCountDisplay = document.getElementById('product-count-display');
    
    if (!grid) return; // Not on collections page

    // State
    let activeFilters = [];
    let currentSort = 'featured';

    // Sidebar Toggles (Mobile)
    const mobileFilterBtn = document.getElementById('mobile-filter-btn');
    const filterSidebar = document.querySelector('.filter-sidebar');
    const closeFilters = document.getElementById('close-filters');

    if (mobileFilterBtn && filterSidebar && closeFilters) {
        mobileFilterBtn.addEventListener('click', () => {
            filterSidebar.classList.add('active');
        });
        closeFilters.addEventListener('click', () => {
            filterSidebar.classList.remove('active');
        });
    }

    // Toggle filter sections
    document.querySelectorAll('.filter-title').forEach(title => {
        title.addEventListener('click', () => {
            const content = title.nextElementSibling;
            const icon = title.querySelector('i');
            if(content.style.display === 'none') {
                content.style.display = 'flex';
                icon.style.transform = 'rotate(0deg)';
            } else {
                content.style.display = 'none';
                icon.style.transform = 'rotate(-180deg)';
            }
        });
    });

    // Event Listeners for Filters
    const checkboxes = document.querySelectorAll('.filter-sidebar input[type="checkbox"]');
    checkboxes.forEach(cb => {
        cb.addEventListener('change', (e) => {
            if (e.target.checked) {
                activeFilters.push(e.target.value);
            } else {
                activeFilters = activeFilters.filter(f => f !== e.target.value);
            }
            updateGrid();
        });
    });

    // Clear filters button
    const clearFiltersBtn = document.getElementById('clear-filters');
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', () => {
            checkboxes.forEach(cb => cb.checked = false);
            activeFilters = [];
            updateGrid();
        });
    }

    // Sorting
    const sortSelect = document.getElementById('sort-select');
    const desktopSortSelect = document.getElementById('desktop-sort-select');

    function handleSortChange(e) {
        currentSort = e.target.value;
        // Sync the other select
        if (e.target === sortSelect && desktopSortSelect) desktopSortSelect.value = currentSort;
        if (e.target === desktopSortSelect && sortSelect) sortSelect.value = currentSort;
        updateGrid();
    }

    if(sortSelect) sortSelect.addEventListener('change', handleSortChange);
    if(desktopSortSelect) desktopSortSelect.addEventListener('change', handleSortChange);

    function createProductCard(product) {
        const wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
        const isWished = wishlist.includes(product.id);
        const heartIcon = isWished ? '<i class="fa-solid fa-heart"></i>' : '<i class="fa-regular fa-heart"></i>';
        const heartClass = isWished ? 'active' : '';
        
        let badgesHTML = '<div class="product-badges">';
        if (product.tags.includes('new')) badgesHTML += '<span class="badge-new">New</span>';
        if (product.trending) badgesHTML += '<span class="badge-trending">Trending</span>';
        if (!product.stock) badgesHTML += '<span class="badge-sale">Out of Stock</span>';
        badgesHTML += '</div>';

        let starsHTML = '<div class="stars">';
        const fullStars = Math.floor(product.rating);
        for(let i=0; i<fullStars; i++) starsHTML += '<i class="fa-solid fa-star"></i>';
        if(product.rating % 1 !== 0) starsHTML += '<i class="fa-solid fa-star-half-stroke"></i>';
        starsHTML += '</div>';

        return `
            <div class="product-card" data-id="${product.id}">
                <div class="product-image-container">
                    ${badgesHTML}
                    <img src="img/${product.src}" alt="${product.name}" class="product-img" loading="lazy">
                    <div class="product-actions">
                        <button class="action-icon-btn add-to-wishlist ${heartClass}" aria-label="Add to Wishlist">
                            ${heartIcon}
                        </button>
                        <button class="action-icon-btn quick-view-btn" aria-label="Quick View">
                            <i class="fa-regular fa-eye"></i>
                        </button>
                        <button class="action-icon-btn add-to-cart-btn" aria-label="Add to Cart">
                            <i class="fa-solid fa-bag-shopping"></i>
                        </button>
                    </div>
                </div>
                <div class="product-info">
                    <p class="product-category">${product.category || 'Clothing'}</p>
                    <h3 class="product-title">${product.name}</h3>
                    ${starsHTML}
                    <p class="product-price">$${product.price.toFixed(2)}</p>
                </div>
            </div>
        `;
    }

    function updateGrid() {
        let filteredProducts = [...products];

        // Filtering Logic
        if (activeFilters.length > 0) {
            filteredProducts = filteredProducts.filter(product => {
                // Determine if product matches ALL active filters? Or ANY? Usually ANY within a category, but we just check if it has any overlapping tags.
                // For a more advanced filter, we'd group by category. Here, if it has any tag that matches the active filters, we show it (OR logic). 
                // But if they select "instock", it must be in stock.
                let matchesTags = true;
                
                // Separate out the 'instock' filter
                const isInstockRequired = activeFilters.includes('instock');
                const otherFilters = activeFilters.filter(f => f !== 'instock');

                if (isInstockRequired && !product.stock) {
                    return false;
                }

                if (otherFilters.length > 0) {
                    // It must have at least one of the tags selected
                    matchesTags = otherFilters.some(filter => product.tags.includes(filter));
                }

                return matchesTags;
            });
        }

        // Sorting Logic
        if (currentSort === 'price-low') {
            filteredProducts.sort((a, b) => a.price - b.price);
        } else if (currentSort === 'price-high') {
            filteredProducts.sort((a, b) => b.price - a.price);
        } else if (currentSort === 'newest') {
            filteredProducts.sort((a, b) => {
                const aNew = a.tags.includes('new') ? 1 : 0;
                const bNew = b.tags.includes('new') ? 1 : 0;
                return bNew - aNew;
            });
        }
        // 'featured' is default order (no sort)

        // Render
        if (filteredProducts.length === 0) {
            grid.innerHTML = '';
            noResults.style.display = 'block';
        } else {
            noResults.style.display = 'none';
            grid.innerHTML = filteredProducts.map(createProductCard).join('');
        }
        
        productCountDisplay.textContent = filteredProducts.length;
    }

    // Initial render
    updateGrid();
});