// Échappe le texte avant de l'insérer dans du HTML
function escapeHtml(text) {
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// --- AFFICHAGE DE LA PAGE PANIER ---
function renderCartPage() {
    const container = document.getElementById('cartPageContainer');
    if (!container) return;

    const cart = JSON.parse(localStorage.getItem('myCart')) || [];

    // Panier vide
    if (cart.length === 0) {
        container.className = "text-center py-12 bg-white rounded-xl shadow-md p-8 col-span-3";
        container.innerHTML = `
            <p class="text-5xl mb-4">🛒</p>
            <h3 class="text-2xl font-bold text-gray-800 mb-2">Votre panier est vide</h3>
            <p class="text-gray-500 mb-6">Ajoutez des composants depuis la page d'accueil.</p>
            <a href="index.html" class="inline-block bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-3 rounded-lg">
                Voir les offres composants
            </a>
        `;
        return;
    }

    container.className = "grid grid-cols-1 lg:grid-cols-3 gap-8";
    let total = 0;
    let itemsHTML = '<div class="lg:col-span-2 space-y-4">';

    cart.forEach((item, index) => {
        total += item.price;
        const label = (typeof window.getCategoryLabel === 'function') ? window.getCategoryLabel(item.name) : '';
        itemsHTML += `
            <div class="bg-white p-5 rounded-xl shadow-sm border border-gray-200 flex justify-between items-center">
                <div>
                    ${label ? `<p class="text-xs uppercase tracking-wide text-gray-400 font-semibold">${escapeHtml(label)}</p>` : ''}
                    <h4 class="font-bold text-lg text-gray-800">${escapeHtml(item.name)}</h4>
                    <p class="text-green-600 font-bold mt-1">${item.price.toFixed(2)} €</p>
                </div>
                <button type="button" onclick="removeFromCart(${index})" class="bg-red-50 text-red-500 hover:bg-red-100 px-3 py-1.5 rounded-lg font-semibold text-sm transition">
                    Supprimer
                </button>
            </div>
        `;
    });

    itemsHTML += '</div>';

    // Vérification de compatibilité du panier
    const report = (typeof window.checkCart === 'function')
        ? window.checkCart(cart)
        : { errors: [], warnings: [] };

    let compatHTML = '';
    if (report.errors.length > 0) {
        compatHTML += `
            <div class="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 text-sm space-y-2">
                <p class="font-bold">⛔ Incompatibilités détectées</p>
                <ul class="list-disc pl-5 space-y-1">
                    ${report.errors.map(e => `<li>${escapeHtml(e)}</li>`).join('')}
                </ul>
            </div>`;
    }
    if (report.warnings.length > 0) {
        compatHTML += `
            <div class="bg-amber-50 border border-amber-200 text-amber-800 rounded-lg p-4 text-sm space-y-2">
                <p class="font-bold">⚠️ À vérifier</p>
                <ul class="list-disc pl-5 space-y-1">
                    ${report.warnings.map(w => `<li>${escapeHtml(w)}</li>`).join('')}
                </ul>
            </div>`;
    }
    if (report.errors.length === 0 && report.warnings.length === 0 && typeof window.checkCart === 'function') {
        compatHTML = `
            <div class="bg-green-50 border border-green-200 text-green-700 rounded-lg p-3 text-sm font-semibold">
                ✅ Aucun problème de compatibilité détecté
            </div>`;
    }

    // Bouton de commande bloqué s'il y a des incompatibilités
    const orderButton = report.errors.length > 0
        ? `<div class="block text-center bg-gray-300 text-gray-500 font-bold py-3.5 rounded-lg cursor-not-allowed">
               Corrigez les incompatibilités pour continuer
           </div>`
        : `<a href="formulaire.html" class="block text-center bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 rounded-lg shadow-md">
               Commander le montage →
           </a>`;

    const summaryHTML = `
        <div class="bg-white p-6 rounded-xl shadow-md border border-gray-200 h-fit space-y-5">
            <h3 class="text-xl font-bold text-gray-800 border-b pb-3">Récapitulatif</h3>
            ${compatHTML}
            <div class="flex justify-between text-lg font-bold text-gray-800">
                <span>Total (${cart.length} article${cart.length > 1 ? 's' : ''})</span>
                <span class="text-green-600">${total.toFixed(2)} €</span>
            </div>
            ${orderButton}
            <button type="button" onclick="clearCart()" class="w-full text-center bg-red-50 text-red-500 hover:bg-red-100 font-semibold py-2.5 rounded-lg text-sm transition">
                🗑️ Vider le panier
            </button>
        </div>
    `;

    container.innerHTML = itemsHTML + summaryHTML;
}

// --- FONCTION DE SUPPRESSION ---
window.removeFromCart = function (index) {
    let cart = JSON.parse(localStorage.getItem('myCart')) || [];
    cart.splice(index, 1);
    localStorage.setItem('myCart', JSON.stringify(cart));

    if (typeof updateCartBadge === 'function') {
        updateCartBadge();
    }
    renderCartPage();
};

// --- VIDER TOUT LE PANIER ---
function doClearCart() {
    localStorage.removeItem('myCart');
    if (typeof updateCartBadge === 'function') {
        updateCartBadge();
    }
    renderCartPage();
    if (typeof showToast === 'function') {
        showToast('Panier vidé');
    }
}

window.clearCart = function () {
    const cart = JSON.parse(localStorage.getItem('myCart')) || [];
    if (cart.length === 0) return;

    // Confirmation avec la fenêtre centrée (définie dans princ1.js)
    if (typeof showModal === 'function') {
        showModal({
            warn: true,
            title: '🗑️ Vider le panier ?',
            intro: `Les ${cart.length} article${cart.length > 1 ? 's' : ''} de votre panier seront supprimés.`,
            buttons: [
                { label: 'Annuler', primary: false },
                { label: 'Tout supprimer', primary: true, onClick: doClearCart }
            ]
        });
    } else {
        doClearCart();
    }
};

document.addEventListener('DOMContentLoaded', () => {
    renderCartPage();
});
