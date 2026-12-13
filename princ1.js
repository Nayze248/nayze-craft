// --- FONCTION DE LECTURE DU PANIER ---
function getCart() {
    try {
        return JSON.parse(localStorage.getItem('myCart')) || [];
    } catch (e) {
        return [];
    }
}

// --- MISE À JOUR DU COMPTEUR DE LA NAVBAR ---
function updateCartBadge() {
    const cart = getCart();
    const badges = document.querySelectorAll('#cartBadge, .cart-count-mobile');
    badges.forEach(badge => {
        badge.innerText = cart.length;
    });
}

// --- NOTIFICATION (TOAST) EN BAS À DROITE ---
function injectToastStyles() {
    if (document.getElementById('toastStyles')) return;
    const style = document.createElement('style');
    style.id = 'toastStyles';
    style.textContent = `
        #toastContainer {
            position: fixed;
            bottom: 20px;
            right: 20px;
            z-index: 9999;
            display: flex;
            flex-direction: column;
            gap: 10px;
            pointer-events: none;
        }
        .toast {
            pointer-events: auto;
            display: flex;
            align-items: center;
            gap: 12px;
            min-width: 260px;
            max-width: 340px;
            background: #111827;
            color: #fff;
            padding: 12px 16px;
            border-radius: 12px;
            border-left: 4px solid #22c55e;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.35);
            font-size: 14px;
            opacity: 0;
            transform: translateX(30px);
            transition: opacity 0.3s ease, transform 0.3s ease;
        }
        .toast.show {
            opacity: 1;
            transform: translateX(0);
        }
        .toast-icon {
            flex-shrink: 0;
            width: 24px;
            height: 24px;
            border-radius: 9999px;
            background: #22c55e;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
        }
        .toast-text { flex: 1; line-height: 1.3; }
        .toast-link {
            color: #60a5fa;
            font-weight: 600;
            text-decoration: none;
            white-space: nowrap;
        }
        .toast-link:hover { text-decoration: underline; }
        .badge-bump { animation: badgeBump 0.4s ease; }
        @keyframes badgeBump {
            0% { transform: scale(1); }
            50% { transform: scale(1.5); }
            100% { transform: scale(1); }
        }
        @media (max-width: 480px) {
            #toastContainer { left: 12px; right: 12px; bottom: 12px; }
            .toast { max-width: none; }
        }
    `;
    document.head.appendChild(style);
}

function showToast(message) {
    injectToastStyles();

    let container = document.getElementById('toastContainer');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toastContainer';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'toast';

    const icon = document.createElement('div');
    icon.className = 'toast-icon';
    icon.textContent = '✓';

    const text = document.createElement('div');
    text.className = 'toast-text';
    text.textContent = message; // textContent : pas d'injection HTML

    const link = document.createElement('a');
    link.className = 'toast-link';
    link.href = 'panier.html';
    link.textContent = 'Voir le panier';

    toast.append(icon, text, link);
    container.appendChild(toast);

    // Apparition
    requestAnimationFrame(() => toast.classList.add('show'));

    // Disparition automatique après 3 secondes
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// --- FONCTION D'AJOUT D'UN PRODUIT ---
window.addToCart = function(productName, price) {
    const cart = getCart();
    cart.push({ name: productName, price: parseFloat(price) });
    localStorage.setItem('myCart', JSON.stringify(cart));
    updateCartBadge();

    // Petite animation sur le compteur du panier
    document.querySelectorAll('#cartBadge, .cart-count-mobile').forEach(badge => {
        badge.classList.remove('badge-bump');
        void badge.offsetWidth; // relance l'animation
        badge.classList.add('badge-bump');
    });

    showToast(`${productName} ajouté au panier`);
};

// --- BOUTON PANIER MOBILE (évite l'erreur toggleCartDrawer is not defined) ---
window.toggleCartDrawer = function() {
    window.location.href = 'panier.html';
};

// Exécution au chargement
document.addEventListener('DOMContentLoaded', () => {
    updateCartBadge();

    // Gestion du Menu Mobile
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }
});
