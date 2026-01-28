import { getProducts, addToCartAPI } from './api.js';

const row = document.getElementById('productsRow');
const searchInput = document.getElementById('searchInput');
const sortSelect = document.getElementById('sortSelect');
const priceRange = document.getElementById('priceRange');
const priceValue = document.getElementById('priceValue');
const categoryFilters = document.querySelectorAll('.filter-chip');
const resetButton = document.getElementById('resetFilters');
const resultsCount = document.getElementById('resultsCount');
const noResults = document.getElementById('noResults');

let allProducts = [];
let currentCategory = 'all';
// პროდუქტების ჩატვირთვა
async function loadProducts() {
    try {
        allProducts = await getProducts();

        // კატეგორიის დამატება
        allProducts = allProducts.map(p => ({
            ...p,
            category: p.category || getRandomCategory()
        }));

        filterAndDisplayProducts();
    } catch (error) {
        console.error('შეცდომა პროდუქტების ჩატვირთვისას:', error);
        row.innerHTML = '<div class="col-12"><div class="alert alert-danger">შეცდომა პროდუქტების ჩატვირთვისას</div></div>';
    }
}
function getRandomCategory() {
    const categories = ['vitamins', 'clothing', 'accessories', 'care', 'food'];
    return categories[Math.floor(Math.random() * categories.length)];
}

function filterAndDisplayProducts() {
    let filtered = [...allProducts];
    if (currentCategory !== 'all') {
        filtered = filtered.filter(p => p.category === currentCategory);
    }
    const searchTerm = searchInput.value.toLowerCase().trim();
    if (searchTerm) {
        filtered = filtered.filter(p => {
            const title = (p.name || p.Tittle || '').toLowerCase();
            return title.includes(searchTerm);
        });
    }
    const maxPrice = parseFloat(priceRange.value);
    filtered = filtered.filter(p => {
        const price = p.price || p.Price || 0;
        return price <= maxPrice;
    });
    const sortType = sortSelect.value;
    switch (sortType) {
        case 'price-asc':
            filtered.sort((a, b) => (a.price || a.Price || 0) - (b.price || b.Price || 0));
            break;
        case 'price-desc':
            filtered.sort((a, b) => (b.price || b.Price || 0) - (a.price || a.Price || 0));
            break;
        case 'name-asc':
            filtered.sort((a, b) => {
                const nameA = (a.name || a.Tittle || '').toLowerCase();
                const nameB = (b.name || b.Tittle || '').toLowerCase();
                return nameA.localeCompare(nameB);
            });
            break;
        case 'name-desc':
            filtered.sort((a, b) => {
                const nameA = (a.name || a.Tittle || '').toLowerCase();
                const nameB = (b.name || b.Tittle || '').toLowerCase();
                return nameB.localeCompare(nameA);
            });
            break;
    }
    displayProducts(filtered);
}
function displayProducts(products) {
    row.innerHTML = '';
    resultsCount.textContent = products.length;

    if (products.length === 0) {
        row.style.display = 'none';
        noResults.style.display = 'block';
        return;
    }

    row.style.display = 'flex';
    noResults.style.display = 'none';

    products.forEach((p, index) => {
        const col = document.createElement('div');
        col.className = 'col-md-4 mb-4';

        const title = p.name || p.Tittle || 'პროდუქტი';
        const price = p.price || p.Price || 0;
        const image = p.image || p.Image || 'https://via.placeholder.com/300';
        const isNew = index % 5 === 0;
        const isSale = index % 7 === 0;

        col.innerHTML = `
            <div class="card h-100 product-card">
                <div style="position: relative;">
                    ${isNew ? '<span class="badge-new">ახალი</span>' : ''}
                    ${isSale ? '<span class="badge-sale">ფასდაკლება</span>' : ''}
                    <a href="product-detail.html?id=${p.id}" class="text-decoration-none">
                        <img src="${image}" class="card-img-top" alt="${title}" style="height: 250px; object-fit: cover;">
                    </a>
                </div>
                <div class="card-body d-flex flex-column">
                    <a href="product-detail.html?id=${p.id}" class="text-decoration-none">
                        <h5 class="card-title text-dark">${title}</h5>
                    </a>
                    <p class="card-text text-muted small">${getCategoryName(p.category)}</p>
                    <p class="card-text text-primary fw-bold fs-5">$${price}</p>
                    <div class="mt-auto">
                        <a href="product-detail.html?id=${p.id}" class="btn btn-outline-primary w-100 mb-2">დეტალები</a>
                        <button class="btn btn-success w-100 add-to-cart-btn" 
                                data-id="${p.id}"
                                data-title="${title}"
                                data-price="${price}"
                                data-image="${image}">
                            🛒 კალათაში დამატება
                        </button>
                    </div>
                </div>
            </div>
        `;
        row.appendChild(col);
    });
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const productData = {
                id: e.target.getAttribute('data-id'),
                name: e.target.getAttribute('data-title'),
                price: parseFloat(e.target.getAttribute('data-price')),
                image: e.target.getAttribute('data-image')
            };
            await addToCart(productData, e.target);
        });
    });
}

// სახელების მინიჭება კატეგორიებს
function getCategoryName(category) {
    const names = {
        vitamins: 'ვიტამინები',
        clothing: 'ტანსაცმელი',
        accessories: 'აქსესუარები',
        care: 'მოვლა',
        food: 'კვება'
    };
    return names[category] || 'პროდუქტი';
}

// კალათაში დამატება
async function addToCart(product, btnElement) {
    let user = JSON.parse(localStorage.getItem('user') || sessionStorage.getItem('user') || 'null');

    if (!user) {
        alert('გთხოვთ, შეხვიდეთ სისტემაში');
        window.location.href = 'login.html';
        return;
    }

    try {
        const originalText = btnElement.innerHTML;
        btnElement.disabled = true;
        btnElement.innerHTML = '<span class="spinner-border spinner-border-sm"></span> დამატება...';

        await addToCartAPI({
            userId: user.id,
            productId: product.id,
            name: product.name,
            price: product.price,
            qty: 1,
            image: product.image
        });
        btnElement.innerHTML = '✅ დამატებულია კალათაში!';
        btnElement.classList.remove('btn-success');
        btnElement.classList.add('btn-secondary');

        setTimeout(() => {
            btnElement.disabled = false;
            btnElement.innerHTML = originalText;
            btnElement.classList.remove('btn-secondary');
            btnElement.classList.add('btn-success');
        }, 2000);

    } catch (error) {
        alert('კალათაში დამატებისას მოხდა შეცდომა');
        console.error(error);
        btnElement.disabled = false;
    }
}
searchInput.addEventListener('input', filterAndDisplayProducts);
sortSelect.addEventListener('change', filterAndDisplayProducts);

priceRange.addEventListener('input', (e) => {
    priceValue.textContent = e.target.value;
    filterAndDisplayProducts();
});
categoryFilters.forEach(chip => {
    chip.addEventListener('click', (e) => {
        categoryFilters.forEach(c => c.classList.remove('active'));
        e.target.classList.add('active');
        currentCategory = e.target.getAttribute('data-category');
        filterAndDisplayProducts();
    });
});
resetButton.addEventListener('click', () => {
    searchInput.value = '';
    sortSelect.value = 'default';
    priceRange.value = 1000;
    priceValue.textContent = '1000';
    currentCategory = 'all';
    categoryFilters.forEach(c => c.classList.remove('active'));
    categoryFilters[0].classList.add('active');
    filterAndDisplayProducts();
});
loadProducts();