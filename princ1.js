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

// --- STYLES (notification + fenêtre de compatibilité) ---
function injectUiStyles() {
    if (document.getElementById('uiStyles')) return;
    const style = document.createElement('style');
    style.id = 'uiStyles';
    style.textContent = `
        /* Notification en bas à droite */
        #toastContainer {
            position: fixed; bottom: 20px; right: 20px; z-index: 9999;
            display: flex; flex-direction: column; gap: 10px; pointer-events: none;
        }
        .toast {
            pointer-events: auto; display: flex; align-items: center; gap: 12px;
            min-width: 260px; max-width: 340px; background: #111827; color: #fff;
            padding: 12px 16px; border-radius: 12px; border-left: 4px solid #22c55e;
            box-shadow: 0 10px 25px rgba(0,0,0,.35); font-size: 14px;
            opacity: 0; transform: translateX(30px);
            transition: opacity .3s ease, transform .3s ease;
        }
        .toast.show { opacity: 1; transform: translateX(0); }
        .toast-icon {
            flex-shrink: 0; width: 24px; height: 24px; border-radius: 9999px;
            background: #22c55e; display: flex; align-items: center;
            justify-content: center; font-weight: bold;
        }
        .toast-text { flex: 1; line-height: 1.3; }
        .toast-link { color: #60a5fa; font-weight: 600; text-decoration: none; white-space: nowrap; }
        .toast-link:hover { text-decoration: underline; }
        .badge-bump { animation: badgeBump .4s ease; }
        @keyframes badgeBump { 0%{transform:scale(1)} 50%{transform:scale(1.5)} 100%{transform:scale(1)} }

        /* Fenêtre centrée */
        .modal-backdrop {
            position: fixed; inset: 0; z-index: 10000; background: rgba(0,0,0,.6);
            display: flex; align-items: center; justify-content: center; padding: 16px;
            opacity: 0; transition: opacity .2s ease;
        }
        .modal-backdrop.show { opacity: 1; }
        .modal-box {
            width: 100%; max-width: 460px; background: #111827; color: #fff;
            border-radius: 16px; padding: 24px; border-top: 5px solid #ef4444;
            box-shadow: 0 25px 50px rgba(0,0,0,.5);
            transform: translateY(10px) scale(.97); transition: transform .2s ease;
        }
        .modal-backdrop.show .modal-box { transform: none; }
        .modal-box.warn { border-top-color: #f59e0b; }
        .modal-title { font-size: 20px; font-weight: 800; margin-bottom: 8px; }
        .modal-intro { color: #d1d5db; font-size: 14px; margin-bottom: 12px; line-height: 1.4; }
        .modal-list { list-style: none; padding: 0; margin: 0 0 18px; display: flex; flex-direction: column; gap: 8px; }
        .modal-list li {
            background: #1f2937; border-radius: 8px; padding: 10px 12px;
            font-size: 14px; line-height: 1.4;
        }
        .modal-actions { display: flex; gap: 10px; justify-content: flex-end; flex-wrap: wrap; }
        .modal-btn {
            border: 0; cursor: pointer; font-weight: 700; font-size: 14px;
            padding: 10px 16px; border-radius: 10px; transition: background .15s ease;
        }
        .modal-btn.primary { background: #2563eb; color: #fff; }
        .modal-btn.primary:hover { background: #3b82f6; }
        .modal-btn.secondary { background: #374151; color: #fff; }
        .modal-btn.secondary:hover { background: #4b5563; }

        @media (max-width: 480px) {
            #toastContainer { left: 12px; right: 12px; bottom: 12px; }
            .toast { max-width: none; }
        }
    `;
    document.head.appendChild(style);
}

// --- NOTIFICATION (TOAST) ---
function showToast(message) {
    injectUiStyles();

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
    text.textContent = message;

    const link = document.createElement('a');
    link.className = 'toast-link';
    link.href = 'panier.html';
    link.textContent = 'Voir le panier';

    toast.append(icon, text, link);
    container.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// --- FENÊTRE CENTRÉE ---
// options : { title, intro, items: [texte], warn: bool, buttons: [{label, primary, onClick}] }
function showModal(options) {
    injectUiStyles();

    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';

    const box = document.createElement('div');
    box.className = 'modal-box' + (options.warn ? ' warn' : '');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');

    const title = document.createElement('div');
    title.className = 'modal-title';
    title.textContent = options.title;
    box.appendChild(title);

    if (options.intro) {
        const intro = document.createElement('div');
        intro.className = 'modal-intro';
        intro.textContent = options.intro;
        box.appendChild(intro);
    }

    if (options.items && options.items.length) {
        const list = document.createElement('ul');
        list.className = 'modal-list';
        options.items.forEach(text => {
            const li = document.createElement('li');
            li.textContent = text;
            list.appendChild(li);
        });
        box.appendChild(list);
    }

    const actions = document.createElement('div');
    actions.className = 'modal-actions';

    function close() {
        document.removeEventListener('keydown', onKey);
        backdrop.classList.remove('show');
        setTimeout(() => backdrop.remove(), 200);
    }
    function onKey(e) {
        if (e.key === 'Escape') close();
    }

    options.buttons.forEach(b => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'modal-btn ' + (b.primary ? 'primary' : 'secondary');
        btn.textContent = b.label;
        btn.addEventListener('click', () => {
            close();
            if (b.onClick) b.onClick();
        });
        actions.appendChild(btn);
    });
    box.appendChild(actions);

    backdrop.appendChild(box);
    backdrop.addEventListener('click', e => {
        if (e.target === backdrop) close();
    });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(backdrop);
    requestAnimationFrame(() => backdrop.classList.add('show'));
}

// --- AJOUT RÉEL AU PANIER (après vérification) ---
function commitAddToCart(productName, price, replacedName) {
    const cart = getCart();

    if (replacedName) {
        const idx = cart.findIndex(i => i.name === replacedName);
        if (idx > -1) cart.splice(idx, 1);
    }

    cart.push({ name: productName, price: parseFloat(price) });
    localStorage.setItem('myCart', JSON.stringify(cart));
    updateCartBadge();

    document.querySelectorAll('#cartBadge, .cart-count-mobile').forEach(badge => {
        badge.classList.remove('badge-bump');
        void badge.offsetWidth;
        badge.classList.add('badge-bump');
    });

    showToast(replacedName
        ? `${productName} remplace ${replacedName}`
        : `${productName} ajouté au panier`);
}

// --- FONCTION D'AJOUT D'UN PRODUIT ---
window.addToCart = function (productName, price) {
    const cart = getCart();

    // Si compat.js n'est pas chargé, on ajoute sans vérification
    const check = (typeof window.checkAddToCart === 'function')
        ? window.checkAddToCart(cart, productName)
        : { errors: [], warnings: [], replaced: null };

    const replacedName = check.replaced ? check.replaced.name : null;

    // 1. Incompatibilité : ajout impossible
    if (check.errors.length > 0) {
        showModal({
            title: '⛔ Composants incompatibles',
            intro: `Impossible d'ajouter « ${productName} » à votre panier :`,
            items: check.errors,
            buttons: [{ label: 'Compris', primary: true }]
        });
        return;
    }

    // 2. Remplacement et/ou avertissement : confirmation demandée
    if (replacedName || check.warnings.length > 0) {
        const label = (typeof window.getCategoryLabel === 'function')
            ? window.getCategoryLabel(productName).toLowerCase()
            : 'composant';

        showModal({
            warn: true,
            title: replacedName ? '🔄 Remplacer ce composant ?' : '⚠️ Attention',
            intro: replacedName
                ? `Vous avez déjà ${replacedName} dans votre panier (un seul ${label} par configuration). Le remplacer par « ${productName} » ?`
                : `À propos de « ${productName} » :`,
            items: check.warnings,
            buttons: [
                { label: 'Annuler', primary: false },
                {
                    label: replacedName ? 'Remplacer' : 'Ajouter quand même',
                    primary: true,
                    onClick: () => commitAddToCart(productName, price, replacedName)
                }
            ]
        });
        return;
    }

    // 3. Tout est bon
    commitAddToCart(productName, price, null);
};

// --- BOUTON PANIER MOBILE ---
window.toggleCartDrawer = function () {
    window.location.href = 'panier.html';
};

// Exécution au chargement
document.addEventListener('DOMContentLoaded', () => {
    updateCartBadge();

    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }
});
