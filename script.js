import { products } from './products.js';

document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. Loading Screen ---
    const loader = document.getElementById('loader');
    if (loader) {
        setTimeout(() => {
            loader.style.opacity = '0';
            setTimeout(() => {
                loader.style.display = 'none';
            }, 600);
        }, 500); // Simulate initial load
    }

    // --- 2. Dark/Light Mode Theme ---
    const themeToggle = document.getElementById('theme-toggle');
    const currentTheme = localStorage.getItem('theme');
    
    if (currentTheme === 'dark') {
        document.body.setAttribute('data-theme', 'dark');
        if(themeToggle) themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
    }

    if(themeToggle) {
        themeToggle.addEventListener('click', () => {
            if (document.body.getAttribute('data-theme') === 'dark') {
                document.body.removeAttribute('data-theme');
                localStorage.setItem('theme', 'light');
                themeToggle.innerHTML = '<i class="fa-regular fa-moon"></i>';
            } else {
                document.body.setAttribute('data-theme', 'dark');
                localStorage.setItem('theme', 'dark');
                themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
            }
        });
    }

    // --- 3. Navbar & Sidebar ---
    const navbar = document.getElementById('navbar');
    const sideNavbar = document.getElementById('side-navbar');
    const sideNavbarActivate = document.getElementById('side-navbar-activate');
    const sideNavbarClose = document.getElementById('side-navbar-close');

    if(sideNavbarActivate && sideNavbar) {
        sideNavbarActivate.addEventListener('click', () => {
            sideNavbar.classList.add('active');
        });
    }

    if(sideNavbarClose && sideNavbar) {
        sideNavbarClose.addEventListener('click', () => {
            sideNavbar.classList.remove('active');
        });
    }

    // Scroll Navbar Effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // --- 4. Announcement Bar Countdown ---
    const offerClose = document.getElementById('offer-close');
    const announcementBar = document.getElementById('announcement-bar');
    
    if (offerClose && announcementBar) {
        offerClose.addEventListener('click', () => {
            announcementBar.style.display = 'none';
        });
    }

    const countdownEl = document.getElementById('countdown');
    if(countdownEl) {
        // Simple mock countdown
        let time = 24 * 3600; // 24 hours in seconds
        setInterval(() => {
            let h = Math.floor(time / 3600);
            let m = Math.floor((time % 3600) / 60);
            let s = time % 60;
            countdownEl.textContent = `Ends in ${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
            time--;
            if (time < 0) time = 24 * 3600;
        }, 1000);
    }

    // --- 5. Intersection Observer for Scroll Animations ---
    const observerOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Don't unobserve if we want it to animate again, but usually one-time is better for performance
                observer.unobserve(entry.target); 
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal-scroll').forEach(el => {
        observer.observe(el);
    });

    // Parallax Effect
    const heroImage = document.querySelector('.parallax .hero-image');
    window.addEventListener('scroll', () => {
        if (heroImage) {
            let scrollPos = window.scrollY;
            heroImage.style.transform = `translateY(${scrollPos * 0.4}px) scale(1.1)`;
        }
    });

    // --- 6. Back to Top Button ---
    const backToTopBtn = document.getElementById('back-to-top');
    if(backToTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 500) {
                backToTopBtn.classList.add('visible');
            } else {
                backToTopBtn.classList.remove('visible');
            }
        });

        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // --- 7. Wishlist Logic ---
    let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
    const wishlistCountEl = document.getElementById('wishlist-count');
    
    function updateWishlistCount() {
        if (wishlistCountEl) {
            wishlistCountEl.textContent = wishlist.length;
        }
    }
    updateWishlistCount();

    function toggleWishlist(productId, btnElement) {
        const index = wishlist.indexOf(productId);
        if (index > -1) {
            wishlist.splice(index, 1);
            if(btnElement) btnElement.innerHTML = '<i class="fa-regular fa-heart"></i>';
            if(btnElement) btnElement.classList.remove('active');
        } else {
            wishlist.push(productId);
            if(btnElement) btnElement.innerHTML = '<i class="fa-solid fa-heart"></i>';
            if(btnElement) btnElement.classList.add('active');
        }
        localStorage.setItem('wishlist', JSON.stringify(wishlist));
        updateWishlistCount();
    }

    // --- 8. Render Products (Index Page) ---
    
    function createProductCard(product) {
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

    const newArrivalsGrid = document.getElementById('new-arrivals-grid');
    if (newArrivalsGrid) {
        const newProducts = products.filter(p => p.tags.includes('new')).slice(0, 4);
        newArrivalsGrid.innerHTML = newProducts.map(createProductCard).join('');
    }

    const mostWantedGrid = document.getElementById('most-wanted-grid');
    if (mostWantedGrid) {
        const trendingProducts = products.filter(p => p.trending).slice(0, 4);
        mostWantedGrid.innerHTML = trendingProducts.map(createProductCard).join('');
    }

    // --- 9. Quick View Modal ---
    const quickViewModal = document.getElementById('quick-view-modal');
    const closeQuickView = document.getElementById('close-quick-view');
    
    if (quickViewModal && closeQuickView) {
        closeQuickView.addEventListener('click', () => {
            quickViewModal.classList.remove('show');
        });

        // Close on outside click
        window.addEventListener('click', (e) => {
            if (e.target === quickViewModal) {
                quickViewModal.classList.remove('show');
            }
        });

        // Attach events to dynamically created buttons
        document.body.addEventListener('click', (e) => {
            // Quick View
            if (e.target.closest('.quick-view-btn')) {
                const card = e.target.closest('.product-card');
                const productId = parseInt(card.getAttribute('data-id'));
                const product = products.find(p => p.id === productId);
                
                if (product) {
                    document.getElementById('qv-title').textContent = product.name;
                    document.getElementById('qv-price').textContent = `$${product.price.toFixed(2)}`;
                    document.getElementById('qv-desc').textContent = product.desc;
                    document.getElementById('qv-main-img').src = `img/${product.src}`;
                    
                    // Rating
                    let starsHTML = '';
                    const fullStars = Math.floor(product.rating);
                    for(let i=0; i<fullStars; i++) starsHTML += '<i class="fa-solid fa-star"></i>';
                    if(product.rating % 1 !== 0) starsHTML += '<i class="fa-solid fa-star-half-stroke"></i>';
                    document.getElementById('qv-rating').innerHTML = starsHTML;

                    // Thumbnails
                    const thumbContainer = document.getElementById('qv-thumbnails');
                    if (product.extraImages && product.extraImages.length > 0) {
                        thumbContainer.innerHTML = product.extraImages.map((src, index) => 
                            `<img src="img/${src}" class="${index === 0 ? 'active' : ''}" alt="Thumbnail">`
                        ).join('');

                        // Thumbnail click logic
                        const thumbs = thumbContainer.querySelectorAll('img');
                        thumbs.forEach(t => {
                            t.addEventListener('click', (ev) => {
                                document.getElementById('qv-main-img').src = ev.target.src;
                                thumbs.forEach(img => img.classList.remove('active'));
                                ev.target.classList.add('active');
                            });
                        });
                    } else {
                        thumbContainer.innerHTML = '';
                    }

                    // Setup Wishlist Button in Modal
                    const qvWishBtn = document.getElementById('qv-add-wishlist');
                    if(wishlist.includes(product.id)) {
                        qvWishBtn.innerHTML = 'Remove from Wishlist <i class="fa-solid fa-heart"></i>';
                    } else {
                        qvWishBtn.innerHTML = 'Add to Wishlist <i class="fa-regular fa-heart"></i>';
                    }
                    
                    // Remove old event listeners by replacing clone
                    const newQvWishBtn = qvWishBtn.cloneNode(true);
                    qvWishBtn.parentNode.replaceChild(newQvWishBtn, qvWishBtn);
                    
                    newQvWishBtn.addEventListener('click', () => {
                        toggleWishlist(product.id, null);
                        if(wishlist.includes(product.id)) {
                            newQvWishBtn.innerHTML = 'Remove from Wishlist <i class="fa-solid fa-heart"></i>';
                        } else {
                            newQvWishBtn.innerHTML = 'Add to Wishlist <i class="fa-regular fa-heart"></i>';
                        }
                        // Update heart icon on main grid if present
                        const gridBtn = document.querySelector(`.product-card[data-id="${product.id}"] .add-to-wishlist`);
                        if(gridBtn) {
                            if(wishlist.includes(product.id)) {
                                gridBtn.innerHTML = '<i class="fa-solid fa-heart"></i>';
                                gridBtn.classList.add('active');
                            } else {
                                gridBtn.innerHTML = '<i class="fa-regular fa-heart"></i>';
                                gridBtn.classList.remove('active');
                            }
                        }
                    });

                    quickViewModal.classList.add('show');
                }
            }

            // Add to Wishlist from Card
            if (e.target.closest('.add-to-wishlist')) {
                const btn = e.target.closest('.add-to-wishlist');
                const card = btn.closest('.product-card');
                const productId = parseInt(card.getAttribute('data-id'));
                toggleWishlist(productId, btn);
            }
        });
    }
});
