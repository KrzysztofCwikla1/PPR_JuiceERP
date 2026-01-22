import { Auth } from "./auth.js";
import { Warehouse } from "./warehouse.js";
import { produceJuice, resetWarehouse, setRecipes } from "./production.js";
import { receivePurchaseOrders, getPurchaseOrders } from "./invoices.js";
import { shipProducts } from "./shipping.js";
import { fetchJuices, fetchMaterials } from "./api.js";
import { DB } from "./db.js";
let juicesCache = [];     
let materialsCache = [];   
let shippingCart = [];     

async function updateUI() {
    await updateWarehouseList();
    await updateReadyList();
    await updatePurchaseOrdersList();
    await updateSelects();
    renderShippingCart();
}

async function updateWarehouseList() {
    const list = document.getElementById("warehouse-list");
    if (!list) return;
    list.innerHTML = "";
    const stock = await Warehouse.getStock();
    stock.forEach(item => {
        const li = document.createElement("li");
        li.textContent = `${item.name}: ${item.quantity}`;
        list.appendChild(li);
    });
}

async function updateReadyList() {
    const list = document.getElementById("ready-list");
    if (!list) return;
    list.innerHTML = "";
    const ready = await DB.load("readyProducts");
    ready.forEach(p => {
        const li = document.createElement("li");
        li.textContent = `${p.type} - ilość: ${p.amount}`;
        list.appendChild(li);
    });
}

async function updatePurchaseOrdersList() {
    const list = document.getElementById("purchase-orders-list");
    if (!list) return;
    list.innerHTML = "";
    const orders = await getPurchaseOrders();
    for (let material in orders) {
        const li = document.createElement("li");
        li.textContent = `${material}: ${orders[material]} (w drodze)`;
        list.appendChild(li);
    }
}

async function updateSelects() {
    const juiceSelect = document.getElementById("juice-type");
    const shippingSelect = document.getElementById("shipping-product-select");
    const addQtySelect = document.getElementById("add-qty-material-select");

    if (juiceSelect) {
        juiceSelect.innerHTML = juicesCache.map(j => 
            `<option value="${j.product}">${j.product}</option>`).join("");
    }

    const materialOptions = materialsCache.map(m => 
        `<option value="${m.name}">${m.name}</option>`).join("");
    
    if (addQtySelect) addQtySelect.innerHTML = materialOptions;

    const readyProducts = await DB.load("readyProducts");
    if (shippingSelect) {
        shippingSelect.innerHTML = juicesCache.map(j => {
            const stock = readyProducts.find(p => p.type === j.product);
            const amount = stock ? stock.amount : 0;
            return `<option value="${j.product}">${j.product} (Dostępne: ${amount})</option>`;
        }).join("");
    }
}

function renderShippingCart() {
    const ul = document.getElementById("shipping-cart");
    if (!ul) return;
    ul.innerHTML = shippingCart.map(item => 
        `<li>${item.type} – ilość: ${item.amount}</li>`).join("");
}

async function loadInitialData() {
    try {
        juicesCache = await fetchJuices();
        materialsCache = await fetchMaterials();
        setRecipes(juicesCache);
        await updateUI();
    } catch (error) {
        console.error("Błąd podczas ładowania danych z API:", error);
        alert("Nie udało się pobrać danych produktów. Sprawdź połączenie z API.");
    }
}

function showSections() {
    document.getElementById("auth-section").style.display = "none";
    [
        "warehouse-section", "production-section", "ready-section", 
        "purchase-orders-section", "shipping-section"
    ].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = "block";
    });
    loadInitialData();
}

window.addEventListener("DOMContentLoaded", async () => {

    if (Auth.currentUser()) showSections();

    document.getElementById("login-btn")?.addEventListener("click", () => {
        const user = document.getElementById("login-username").value;
        const pass = document.getElementById("login-password").value;
        try {
            Auth.login(user, pass);
            showSections();
        } catch (e) { 
            alert(e.message); 
        }
    });

    document.getElementById("add-qty-material-btn")?.addEventListener("click", async () => {
        const name = document.getElementById("add-qty-material-select").value;
        const qty = parseInt(document.getElementById("add-qty-material-amount").value);
        if (!isNaN(qty) && qty > 0) {
            await Warehouse.addMaterial(name, qty);
            await updateUI();
        }
    });

    document.getElementById("produce-btn")?.addEventListener("click", async () => {
        const type = document.getElementById("juice-type").value;
        const amount = parseInt(document.getElementById("juice-amount").value);
        
        if (isNaN(amount) || amount <= 0) {
            alert("Podaj poprawną ilość!");
            return;
        }

        const result = await produceJuice(type, amount);
        const msg = document.getElementById("production-message");
        
        if (result.success) {
            msg.style.color = "green";
            msg.textContent = "Produkcja zakończona sukcesem!";
        } else {
            msg.style.color = "red";
            msg.textContent = "Braki: " + JSON.stringify(result.missing);
        }
        await updateUI();
    });

    document.getElementById("add-to-shipping-cart-btn")?.addEventListener("click", async () => {
        const product = document.getElementById("shipping-product-select").value;
        const amountInput = document.getElementById("shipping-amount");
        const amount = parseInt(amountInput.value);
        
        if (!product || isNaN(amount) || amount <= 0) return;

        const readyProducts = await DB.load("readyProducts");
        const stockItem = readyProducts.find(p => p.type === product);
        const availableAmount = stockItem ? stockItem.amount : 0;

        const existingInCart = shippingCart.find(p => p.type === product);
        const currentInCart = existingInCart ? existingInCart.amount : 0;

        if (currentInCart + amount > availableAmount) {
            alert(`Błąd! Próbujesz dodać ${amount} szt., ale w magazynie pozostało tylko ${availableAmount - currentInCart} wolnych sztuk tego produktu.`);
            return;
        }

        if (existingInCart) {
            existingInCart.amount += amount;
        } else {
            shippingCart.push({ type: product, amount });
        }
        
        amountInput.value = 1;
        renderShippingCart();
    });

    document.getElementById("ship-products-btn")?.addEventListener("click", async () => {
        const shop = document.getElementById("shop-select").value;
        if (!shop || shippingCart.length === 0) {
            alert("Koszyk jest pusty lub nie wybrano sklepu");
            return;
        }
        
        const result = await shipProducts(shop, shippingCart);
        if (result.success) {
            shippingCart = [];
            await updateUI();
            alert(`Wysłano do ${shop}.`);
        } else {
            alert(result.message);
        }
    });

    document.getElementById("receive-orders-btn")?.addEventListener("click", async () => {
        await receivePurchaseOrders();
        const msg = document.getElementById("production-message");
        if (msg) msg.textContent = "";
        await updateUI();
        alert("Materiały zostały przyjęte do magazynu.");
    });

    document.getElementById("reset-warehouse-btn")?.addEventListener("click", async () => {
        if (confirm("Czy na pewno chcesz zresetować stan magazynu na serwerze?")) {
            await resetWarehouse();
            location.reload();
        }
    });
});