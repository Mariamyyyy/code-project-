
const API_BASE = 'https://6979f599cc9c576a8e185e3f.mockapi.io';

// ==============================================
// მომხმარებელი (Users)
// ==============================================

export const addUser = async (user) => {
    try {
        const res = await fetch(`${API_BASE}/Users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: user.name,
                Email: user.email,
                Password: user.password || 'demo123',
                createdAt: Date.now()
            })
        });
        
        if (res.ok) {
            const data = await res.json();
            console.log('✅ მომხმარებელი შენახულია MockAPI:', data);
            return {
                id: data.id,
                name: data.name,
                email: data.Email,
                createdAt: data.createdAt
            };
        }

        throw new Error('Failed to add user');
    } catch (e) {
        console.warn('⚠️ MockAPI მიუწვდომელია, შექმნილია ლოკალური მომხმარებელი');
        return {
            id: 'local-' + Date.now(),
            name: user.name,
            email: user.email,
            createdAt: Date.now()
        };
    }
};

export const getUserByEmail = async (email) => {
    try {
        const res = await fetch(`${API_BASE}/Users`);
        if (res.ok) {
            const users = await res.json();
            return users.find(u => u.Email === email) || null;
        }
        return null;
    } catch (e) {
        console.error('მომხმარებლის ძებნისას მოხდა შეცდომა:', e);
        return null;
    }
};

export const updateUser = async (userId, userData) => {
    try {
        const res = await fetch(`${API_BASE}/Users/${userId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: userData.name,
                Email: userData.email
            })
        });

        if (res.ok) {
            return await res.json();
        }
        throw new Error('Failed to update user');
    } catch (e) {
        console.error('მომხმარებლის განახლებისას მოხდა შეცდომა:', e);
        // განახლება localStorage
        const user = JSON.parse(localStorage.getItem('user') || sessionStorage.getItem('user'));
        if (user && user.id === userId) {
            user.name = userData.name;
            user.email = userData.email;
            const storage = localStorage.getItem('user') ? localStorage : sessionStorage;
            storage.setItem('user', JSON.stringify(user));
            return user;
        }
        throw e;
    }
};
// პროდუქტები
export const getProducts = async () => {
    try {
        const res = await fetch(`${API_BASE}/Products`);
        
        if (res.ok) {
            const products = await res.json();
            console.log('✅ პროდუქტები ჩამოტვირთულია MockAPI-დან:', products.length);
            
            
            return products.map(p => ({
                id: p.id,
                name: p.Tittle,  // Tittle → name
                price: p.Price,  // Price → price
                image: p.Image,  // Image → image
                description: p.description || '',
                category: p.category || 'general',
                stock: p.stock || 0,
                createdBy: p.createdBy || 'admin',
                createdAt: p.createdAt
            }));
        }

        throw new Error('Failed to load products');
    } catch (e) {
        console.warn('⚠️ MockAPI მიუწვდომელია, დაბრუნებულია  პროდუქტები');
        return getMockProducts();
    }
};

export const getProduct = async (productId) => {
    try {
        const res = await fetch(`${API_BASE}/Products/${productId}`);
        
        if (res.ok) {
            const p = await res.json();
            return {
                id: p.id,
                name: p.Tittle,
                price: p.Price,
                image: p.Image,
                description: p.description || '',
                category: p.category || 'general',
                stock: p.stock || 0,
                createdBy: p.createdBy,
                createdAt: p.createdAt
            };
        }

        return null;
    } catch (e) {
        console.error('შეცდომა პროდუქტის ჩატვირთვისას:', e);
        return null;
    }
};

export const addProduct = async (product) => {
    try {
        const res = await fetch(`${API_BASE}/Products`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                Tittle: product.name,      // name → Tittle
                Price: product.price,       // price → Price
                Image: product.image,       // image → Image
                description: product.description,
                category: product.category,
                stock: product.stock || 100,
                createdBy: product.userId,
                createdAt: Date.now()
            })
        });

        if (res.ok) {
            const data = await res.json();
            console.log('პროდუქტი დამატებულია:', data);
            return data;
        }

        throw new Error('Failed to add product');
    } catch (e) {
        console.error('შეცდომა დამატებისას:', e);
        throw e;
    }
};

export const updateProduct = async (productId, product) => {
    try {
        const res = await fetch(`${API_BASE}/Products/${productId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                Tittle: product.name,
                Price: product.price,
                Image: product.image,
                description: product.description,
                category: product.category,
                stock: product.stock
            })
        });

        if (res.ok) {
            return await res.json();
        }

        throw new Error('Failed to update product');
    } catch (e) {
        console.error('შეცდომა განახლებისას:', e);
        throw e;
    }
};

export const deleteProduct = async (productId, userId) => {
    try {

        const product = await getProduct(productId);
        
        if (!product) {
            throw new Error('პროდუქტი არ მოიძებნა');
        }

        if (product.createdBy && product.createdBy !== userId) {
            throw new Error(' წაშალოს მხოლოდ პროდუქტის მფლობელმა');
        }

        const res = await fetch(`${API_BASE}/Products/${productId}`, {
            method: 'DELETE'
        });

        if (res.ok) {
            console.log('✅წაშლილია პროდუქტი:', productId);
            return true;
        }

        throw new Error('Failed to delete product');
    } catch (e) {
        console.error('წაშლისას შეცდომა:', e);
        throw e;
    }
};
export const addToCartAPI = async (item) => {
    try {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        
        console.log('კალათაში დამატება:', {
            productId: item.productId,
            userId: item.userId,
            name: item.name
        });
        
        console.log('📦 კალათა:', cart);
        
    
        const existingIndex = cart.findIndex(
            i => String(i.productId) === String(item.productId) && 
                 String(i.userId) === String(item.userId)
        );

        console.log('ძებნა პროდუქტის: productId=' + item.productId + ', ნაპოვნია:', existingIndex);

        if (existingIndex >= 0) {
            // რაოდენობის გაზრდა
            cart[existingIndex].qty += item.qty || 1;
            console.log('➕ პროდუქტის რაოდენობის გაზრდა:', cart[existingIndex]);
        } else {
         
            const newItem = {
                id: 'cart-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9),
                userId: item.userId,
                productId: item.productId,
                Tittle: item.name,       
                Price: item.price,        
                Image: item.image,        
                qty: item.qty || 1,
                createdAt: Date.now()
            };
            cart.push(newItem);
            console.log(' დაემატა კალათაში:', newItem);
        }

        localStorage.setItem('cart', JSON.stringify(cart));
        console.log('კალათაში შენახვა:', cart.length);
        
        return existingIndex >= 0 ? cart[existingIndex] : cart[cart.length - 1];
    } catch (e) {
        console.error(' შეცდომა კალათის დამატებისას', e);
        throw e;
    }
};

export const getCart = async (userId) => {
    try {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const userCart = cart.filter(item => item.userId === userId);
        console.log('✅ კალათი ჩატვირთულია:', userCart.length, 'პროდუქტი');
        return userCart;
    } catch (e) {
        console.error('შეცდომა კალათის ჩატვირთვისას:', e);
        return [];
    }
};

export const updateCartItem = async (cartItemId, qty) => {
    try {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const itemIndex = cart.findIndex(i => i.id === cartItemId);

        if (itemIndex >= 0) {
            cart[itemIndex].qty = qty;
            localStorage.setItem('cart', JSON.stringify(cart));
            return cart[itemIndex];
        }

        throw new Error('Cart item not found');
    } catch (e) {
        console.error('შეცდომა კალათის განახლებისას:', e);
        throw e;
    }
};

export const deleteCartItem = async (id) => {
    try {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const newCart = cart.filter(item => item.id !== id);
        localStorage.setItem('cart', JSON.stringify(newCart));
        console.log('✅ გასუფთავებულია კალათა');
        return true;
    } catch (e) {
        console.error('წაშლა კალათიდან:', e);
        throw e;
    }
};

export const clearCart = async (userId) => {
    try {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const newCart = cart.filter(item => item.userId !== userId);
        localStorage.setItem('cart', JSON.stringify(newCart));
        console.log('✅ გასუფთავებულია კალათა');
        return true;
    } catch (e) {
        console.error('შეცდომა კალათის გასუფთავებისას:', e);
        throw e;
    }
};

export const completeCheckout = async (userId, items, total) => {
    try {
        // ურნის გასუფთავება
        await clearCart(userId);
        
        console.log('✅გაფორმებულია)');
        
        return {
            id: 'ORDER-' + Date.now(),
            userId: userId,
            total: total,
            status: 'completed',
            createdAt: Date.now()
        };
    } catch (e) {
        console.error('შეცდომა გაფორმებისას:', e);
        throw e;
    }
};


// Проверка доступности API
export const isAPIAvailable = async () => {
    try {
        const res = await fetch(`${API_BASE}/Products`);
        return res.ok;
    } catch {
        return false;
    }
};