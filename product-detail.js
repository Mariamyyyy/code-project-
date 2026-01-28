
import { getProducts, addToCartAPI } from './api.js';

const productDetailContainer = document.getElementById('productDetail');
const breadcrumb = document.getElementById('breadcrumbProduct');

async function loadProductDetail() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');

    if (!productId) {
        productDetailContainer.innerHTML = `
            <div class="col-12">
                <div class="alert alert-warning">
                    პროდუქტი ვერ მოიძებნა. <a href="products.html">დაბრუნდი პროდუქტებთან</a>
                </div>
            </div>
        `;
        return;
    }

    try {
        const products = await getProducts();
        const product = products.find(p => p.id == productId);

        if (!product) {
            productDetailContainer.innerHTML = `
                <div class="col-12">
                    <div class="alert alert-warning">
                        პროდუქტი ვერ მოიძებნა. <a href="products.html">დაბრუნდი პროდუქტებთან</a>
                    </div>
                </div>
            `;
            return;
        }

        const title = product.name || product.Tittle || 'Товар';
        const price = product.price || product.Price || 0;
        const image = product.image || product.Image || 'https://via.placeholder.com/500';
        const description = product.description || product.Description || 'პროდუქტის აღწერა არ არის';

        breadcrumb.textContent = title;
        document.title = `${title} | Gesta`;

        productDetailContainer.innerHTML = `
            <div class="col-md-6">
                <img src="${image}" class="product-image mb-3" id="mainImage" alt="${title}">
                
                <!-- Thumbnails (თუ არსებობს მეტი სურათი) -->
                <div class="d-flex gap-2" id="thumbnails">
                    <img src="${image}" class="thumbnail active" alt="${title}">
                </div>
            </div>
            
            <div class="col-md-6">
                <h1 class="mb-3">${title}</h1>
                
                <!-- Rating -->
                <div class="mb-3">
                    <span class="star-rating">★★★★★</span>
                    <span class="text-muted ms-2">(45 შეფასება)</span>
                </div>
                
                <!-- Price -->
                <h2 class="text-primary mb-4">$${price}</h2>
                
                <!-- Description -->
                <div class="mb-4">
                    <h5>Описание</h5>
                    <p class="text-muted">${description}</p>
                </div>
                
                <!-- Specifications -->
                <div class="mb-4">
                    <h5>მახასიათებლები</h5>
                    <ul class="list-unstyled">
                        <li>✓ უსაფრთხო და პრაქტიკული</li>
                        <li>✓ ბუნებრივი ინგრედიენტები</li>
                        <li>✓ მედიკოსების მიერ  რეკომენდირებული</li>
                        <li>✓ სწრაფი მომსახურება</li>
                    </ul>
                </div>
                
                <!-- Quantity and Add to Cart -->
                <div class="mb-4">
                    <label for="quantity" class="form-label">Количество</label>
                    <div class="input-group mb-3" style="max-width: 200px;">
                        <button class="btn btn-outline-secondary" type="button" id="decreaseQty">-</button>
                        <input type="number" class="form-control quantity-input text-center" id="quantity" value="1" min="1">
                        <button class="btn btn-outline-secondary" type="button" id="increaseQty">+</button>
                    </div>
                </div>
                
                <div class="d-grid gap-2 d-md-flex">
                    <button class="btn btn-success btn-lg flex-fill" id="addToCartBtn">კალათაში დამატება </button>
                    <button class="btn btn-outline-primary btn-lg" id="buyNowBtn">ყიდვა </button>
                </div>
                
                <!-- Additional Info -->
                <div class="mt-4">
                    <div class="alert alert-info">
                        <strong>უფასო მომსახურება</strong> 50$-ის მინიმალური შეკვეთის შემთხვევაში
                    </div>
                </div>
            </div>
            
            <!-- Reviews Section -->
            <div class="col-12 mt-5">
                <h3>მომხმარებლის შეფასებები</h3>
                <hr>
                <div class="card mb-3">
                    <div class="card-body">
                        <div class="d-flex justify-content-between">
                            <div>
                                <strong>ნანა</strong>
                                <div class="star-rating">★★★★★</div>
                            </div>
                            <small class="text-muted"> 2 დღის წინ</small>
                        </div>
                        <p class="mt-2 mb-0">ძალიან კარგია, კომფორტულია,მომეწონა. რეკომენდაციას გიწევთ.</p>
                    </div>
                </div>
                
                <div class="card mb-3">
                    <div class="card-body">
                        <div class="d-flex justify-content-between">
                            <div>
                                <strong>მარინა</strong>
                                <div class="star-rating">★★★★☆</div>
                            </div>
                            <small class="text-muted">1 კვირის წინ</small>
                        </div>
                        <p class="mt-2 mb-0">კარგი ხარისხი,სწრაფი მიტანის სერვისი.</p>
                    </div>
                </div>
            </div>
        `;
        const qtyInput = document.getElementById('quantity');
        document.getElementById('decreaseQty').addEventListener('click', () => {
            if (qtyInput.value > 1) {
                qtyInput.value = parseInt(qtyInput.value) - 1;
            }
        });
        document.getElementById('increaseQty').addEventListener('click', () => {
            qtyInput.value = parseInt(qtyInput.value) + 1;
        });
        // კალათაში დამატება
        document.getElementById('addToCartBtn').addEventListener('click', async () => {
            await addToCart(product, parseInt(qtyInput.value));
        });

        // შეძენა 
        document.getElementById('buyNowBtn').addEventListener('click', async () => {
            await addToCart(product, parseInt(qtyInput.value));
            window.location.href = 'cart.html';
        });

    } catch (error) {
        console.error('პროდუქტის ჩატვირთვის შეცდომა:', error);
        productDetailContainer.innerHTML = `
            <div class="col-12">
                <div class="alert alert-danger">
                    პროდუქტის ჩატვირთვის შეცდომა. <a href="products.html">დაბრუნება პროდუქტებში</a>
                    </div>
            </div>
        `;
    }
}

// დამატებულია კალათაში
async function addToCart(product, quantity = 1) {
    let user = JSON.parse(localStorage.getItem('user') || sessionStorage.getItem('user') || 'null');

    if (!user) {
        alert('გთხოვთ, შეხვიდეთ სისტემაში');
        window.location.href = 'login.html';
        return;
    }

    try {
        const btn = document.getElementById('addToCartBtn');
        const originalText = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Добавление...';

        const title = product.name || product.Tittle;
        const price = product.price || product.Price;
        const image = product.image || product.Image;

        console.log('პროდუქტის დამატება', { product, quantity });

        await addToCartAPI({
            userId: user.id,
            productId: product.id,
            name: title,
            price: price,
            qty: quantity,
            image: image
        });

        btn.innerHTML = 'დამატებულია კალათაში!';
        btn.classList.remove('btn-success');
        btn.classList.add('btn-success');

        setTimeout(() => {
            btn.disabled = false;
            btn.innerHTML = originalText;
        }, 2000);

    } catch (error) {
        alert('პროდუქტის დამატების შეცდომა კალათაში');
        console.error(error);
        document.getElementById('addToCartBtn').disabled = false;
    }
}

loadProductDetail();