const carsData = [
    {
        id: 1,
        name: "Mercedes AMG GT",
        price: 120000,
        category: "Sports",
       image: "imges/10.jfif"
    },
    {
        id: 2,
        name: "BMW M4 Competition",
        price: 85000,
        category: "Coupe",
        image: "imges/20.jfif"
    },
    {
        id: 3,
        name: "Audi R8 V10",
        price: 145000,
        category: "Sports",
        image: "imges/30.jfif"
    },
    {
        id: 4,
        name: "Range Rover Autobiography",
        price: 110000,
        category: "SUV",
        image: "imges/40.jfif"
    },
    {
        id: 5,
        name: "Porsche 911 Carrera",
        price: 130000,
        category: "Sports",
        image:  "imges/50.jfif"
    },
    {
        id: 6,
        name: "Mercedes G-Class G63",
        price: 180000,
        category: "SUV",
        image:  "imges/60.jfif"
    },
    {
        id: 7,
        name: "Tesla Model S Plaid",
        price: 95000,
        category: "Electric",
        image:  "imges/70.jfif"
    },
    {
        id: 8,
        name: "Audi RS7 Sportback",
        price: 118000,
        category: "Sedan",
        image: "imges/80.jfif"
    },
    {
        id: 9,
        name: "BMW X6 M",
        price: 105000,
        category: "SUV",
        image: "imges/90.jfif"
    }
];

let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;
let cart = JSON.parse(localStorage.getItem("carCart")) || [];
let favorites = JSON.parse(localStorage.getItem("carFavorites")) || [];

function saveState() {
    localStorage.setItem("carCart", JSON.stringify(cart));
    localStorage.setItem("carFavorites", JSON.stringify(favorites));
}

function showSection(sectionName) {
    if (sectionName === "cart" && !currentUser) {
        sectionName = "login";
    }

    document.getElementById("home-section").classList.add("hidden");
    document.getElementById("login-section").classList.add("hidden");
    document.getElementById("register-section").classList.add("hidden");
    document.getElementById("cart-section").classList.add("hidden");

    if (sectionName === "home") {
        document.getElementById("home-section").classList.remove("hidden");
    } else if (sectionName === "login") {
        document.getElementById("login-section").classList.remove("hidden");
    } else if (sectionName === "register") {
        document.getElementById("register-section").classList.remove("hidden");
    } else if (sectionName === "cart") {
        document.getElementById("cart-section").classList.remove("hidden");
        renderCartPage();
    }
}

function updateNavbar() {
    const authButtons = document.getElementById("auth-buttons");
    const userControls = document.getElementById("user-controls");
    const userGreeting = document.getElementById("user-greeting");

    if (currentUser) {
        authButtons.classList.add("hidden");
        userControls.classList.remove("hidden");
        userGreeting.textContent = `Hello, ${currentUser.firstName}`;
    } else {
        authButtons.classList.remove("hidden");
        userControls.classList.add("hidden");
    }

    updateCartBadge();
    renderCartDropdown();
}

function updateCartBadge() {
    const badge = document.getElementById("cart-count");
    badge.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
}

function renderProducts(productsList) {
    const grid = document.getElementById("products-grid");

    grid.innerHTML = productsList.map(car => {
        const inCart = cart.some(item => item.id === car.id);
        const isFav = favorites.includes(car.id);

        return `
            <div class="product-card">
                <img src="${car.image}" alt="${car.name}" class="product-img">
                <div class="product-body">
                    <h3 class="product-title">${car.name}</h3>
                    <p class="product-price">Price: $${car.price.toLocaleString()}</p>
                    <p class="product-category">Category: ${car.category}</p>
                    <div class="product-actions">
                        <button class="fav-btn ${isFav ? 'active' : ''}" onclick="toggleFavorite(${car.id})">
                            <i class="fas fa-heart"></i>
                        </button>
                        <button class="btn ${inCart ? 'btn-danger' : 'btn-primary'}" onclick="toggleCart(${car.id})">
                            ${inCart ? 'Remove from Cart' : 'Add to Cart'}
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join("");
}

function toggleCart(carId) {
    if (!currentUser) {
        showSection("login");
        return;
    }

    const index = cart.findIndex(item => item.id === carId);
    if (index > -1) {
        cart.splice(index, 1);
    } else {
        const car = carsData.find(c => c.id === carId);
        cart.push({ ...car, quantity: 1 });
    }

    saveState();
    updateCartBadge();
    renderCartDropdown();
    handleSearch();
}

function toggleFavorite(carId) {
    if (!currentUser) {
        showSection("login");
        return;
    }

    const index = favorites.indexOf(carId);
    if (index > -1) {
        favorites.splice(index, 1);
    } else {
        favorites.push(carId);
    }

    saveState();
    handleSearch();
    renderCartPage();
}

function handleSearch() {
    const query = document.getElementById("search-input").value.toLowerCase().trim();
    const type = document.getElementById("search-type").value;

    const filtered = carsData.filter(car =>
        type === "name"
            ? car.name.toLowerCase().includes(query)
            : car.category.toLowerCase().includes(query)
    );

    renderProducts(filtered);
}

function renderCartDropdown() {
    const container = document.getElementById("cart-dropdown-items");
    if (cart.length === 0) {
        container.innerHTML = `<p style="text-align:center; font-size:13px; color:#666; padding:10px;">Your cart is empty.</p>`;
        return;
    }

    container.innerHTML = cart.map(item => `
        <div class="dropdown-item">
            <div class="dropdown-item-info">
                <h5>${item.name}</h5>
                <div class="qty-controls">
                    <button class="qty-btn" onclick="changeQuantity(${item.id}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button class="qty-btn" onclick="changeQuantity(${item.id}, 1)">+</button>
                </div>
            </div>
            <div class="dropdown-item-price">
                <span>Price:</span><br>
                <strong>$${(item.price * item.quantity).toLocaleString()}</strong>
            </div>
        </div>
    `).join("");
}

function changeQuantity(carId, delta) {
    const item = cart.find(c => c.id === carId);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) {
        cart = cart.filter(c => c.id !== carId);
    }

    saveState();
    updateCartBadge();
    renderCartDropdown();
    handleSearch();
    renderCartPage();
}

function renderCartPage() {
    const cartContainer = document.getElementById("cart-page-items");
    const favContainer = document.getElementById("favorites-page-items");
    const totalEl = document.getElementById("total-price");

    if (cart.length === 0) {
        cartContainer.innerHTML = `<p style="color:#555;">Your cart is empty.</p>`;
    } else {
        cartContainer.innerHTML = cart.map(item => `
            <div class="cart-card">
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-card-info">
                    <h4>${item.name}</h4>
                    <p>Category: ${item.category}</p>
                    <p>Price: $${(item.price * item.quantity).toLocaleString()}</p>
                    <div class="cart-card-actions">
                        <div class="qty-controls">
                            <button class="qty-btn" onclick="changeQuantity(${item.id}, -1)">-</button>
                            <span>${item.quantity}</span>
                            <button class="qty-btn" onclick="changeQuantity(${item.id}, 1)">+</button>
                        </div>
                        <button class="btn btn-danger" onclick="removeFromCartPage(${item.id})">Remove From Cart</button>
                    </div>
                </div>
            </div>
        `).join("");
    }

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    totalEl.textContent = total.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    const favCars = carsData.filter(car => favorites.includes(car.id));
    if (favCars.length === 0) {
        favContainer.innerHTML = `<p style="color:#555;">You have no favorite items.</p>`;
    } else {
        favContainer.innerHTML = favCars.map(car => `
            <div class="fav-card">
                <img src="${car.image}" alt="${car.name}">
                <h4>${car.name}</h4>
                <p>Category: ${car.category}</p>
                <button class="fav-btn active" onclick="toggleFavorite(${car.id})">
                    <i class="fas fa-heart"></i>
                </button>
            </div>
        `).join("");
    }
}

function removeFromCartPage(carId) {
    cart = cart.filter(item => item.id !== carId);
    saveState();
    updateCartBadge();
    renderCartDropdown();
    handleSearch();
    renderCartPage();
}

document.addEventListener("DOMContentLoaded", () => {
    updateNavbar();
    renderProducts(carsData);

    document.getElementById("search-input").addEventListener("input", handleSearch);
    document.getElementById("search-btn").addEventListener("click", handleSearch);
    document.getElementById("search-type").addEventListener("change", handleSearch);

    const cartIcon = document.getElementById("cart-icon");
    const cartDropdown = document.getElementById("cart-dropdown");
    cartIcon.addEventListener("click", (e) => {
        e.stopPropagation();
        cartDropdown.classList.toggle("hidden");
    });
    document.addEventListener("click", (e) => {
        if (!cartDropdown.contains(e.target)) {
            cartDropdown.classList.add("hidden");
        }
    });

    document.getElementById("logout-btn").addEventListener("click", () => {
        localStorage.removeItem("currentUser");
        currentUser = null;
        updateNavbar();
        showSection("home");
    });

    document.getElementById("register-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const newUser = {
            firstName: document.getElementById("reg-fname").value.trim(),
            lastName: document.getElementById("reg-lname").value.trim(),
            email: document.getElementById("reg-email").value.trim(),
            password: document.getElementById("reg-password").value
        };
        localStorage.setItem("registeredUser", JSON.stringify(newUser));
        alert("Account created successfully!");
        showSection("login");
    });

    document.getElementById("login-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const email = document.getElementById("login-email").value.trim();
        const password = document.getElementById("login-password").value;
        const savedUser = JSON.parse(localStorage.getItem("registeredUser"));

        if (savedUser && savedUser.email === email && savedUser.password === password) {
            localStorage.setItem("currentUser", JSON.stringify(savedUser));
            currentUser = savedUser;
            updateNavbar();
            showSection("home");
        } else {
            alert("Invalid email or password! Please register first.");
        }
    });
});