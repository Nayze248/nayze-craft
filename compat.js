// =====================================================================
//  COMPATIBILITÉ DES COMPOSANTS
//  Les clés de PRODUCTS doivent être EXACTEMENT le nom passé à
//  addToCart('...', prix) dans index.html.
//  Pour ajouter un produit : copie une ligne de sa catégorie et adapte-la.
//  Un produit absent de la liste est accepté sans aucune vérification.
// =====================================================================

const CATEGORIES = {
    cpu: 'Processeur',
    mobo: 'Carte mère',
    ram: 'Mémoire RAM',
    gpu: 'Carte graphique',
    psu: 'Alimentation',
    case: 'Boîtier'
};

const PRODUCTS = {
    // --- Cartes mères : socket, type de RAM, format ---
    'MSI B650 Gaming Plus WiFi':   { cat: 'mobo', socket: 'AM5',     ramType: 'DDR5', formFactor: 'ATX' },
    'ASUS ROG Strix B760-F':       { cat: 'mobo', socket: 'LGA1700', ramType: 'DDR5', formFactor: 'ATX' },
    'Gigabyte X670 AORUS ELITE':   { cat: 'mobo', socket: 'AM5',     ramType: 'DDR5', formFactor: 'ATX' },

    // --- Processeurs : socket, types de RAM gérés ---
    'AMD Ryzen 7 7800X3D':         { cat: 'cpu', socket: 'AM5',     ramTypes: ['DDR5'] },
    'Intel Core i5-13600KF':       { cat: 'cpu', socket: 'LGA1700', ramTypes: ['DDR4', 'DDR5'], noIgpu: true },
    'AMD Ryzen 5 7600X':           { cat: 'cpu', socket: 'AM5',     ramTypes: ['DDR5'] },

    // --- Mémoire RAM ---
    'Corsair DDR5 32GB':           { cat: 'ram', ramType: 'DDR5' },
    'G.Skill Trident Z5 32GB':     { cat: 'ram', ramType: 'DDR5' },
    'Kingston Fury 16GB DDR4':     { cat: 'ram', ramType: 'DDR4' },

    // --- Cartes graphiques : longueur (mm), alimentation recommandée (W) ---
    'NVIDIA RTX 4070 Super':       { cat: 'gpu', length: 244, psuReco: 650 },
    'AMD Radeon RX 7800 XT':       { cat: 'gpu', length: 267, psuReco: 700 },
    'NVIDIA RTX 4060':             { cat: 'gpu', length: 240, psuReco: 550 },

    // --- Alimentations : puissance (W) ---
    'Corsair RM750e 750W':         { cat: 'psu', watts: 750 },
    'MSI MAG A850GL 850W':         { cat: 'psu', watts: 850 },
    'be quiet! 600W':              { cat: 'psu', watts: 600 },

    // --- Boîtiers : formats de carte mère acceptés, longueur max de carte graphique (mm) ---
    'NZXT H5 Flow':                { cat: 'case', formFactors: ['ATX', 'mATX', 'ITX'],           maxGpuLength: 365 },
    'Corsair 4000D Airflow':       { cat: 'case', formFactors: ['ATX', 'mATX', 'ITX'],           maxGpuLength: 360 },
    'Lian Li O11 Dynamic':         { cat: 'case', formFactors: ['E-ATX', 'ATX', 'mATX', 'ITX'],  maxGpuLength: 422 }
};

// --- Utilitaires ---
function partsFromCart(cart) {
    return cart
        .filter(item => PRODUCTS[item.name])
        .map(item => Object.assign({ name: item.name }, PRODUCTS[item.name]));
}

function firstOf(parts, cat) {
    return parts.find(p => p.cat === cat);
}

// --- Règles : renvoie { errors: [...], warnings: [...] } ---
// Chaque problème est { msg, names } (names = composants concernés).
function analyze(parts, opts) {
    opts = opts || {};
    const errors = [];
    const warnings = [];

    const cpu = firstOf(parts, 'cpu');
    const mobo = firstOf(parts, 'mobo');
    const ram = firstOf(parts, 'ram');
    const gpu = firstOf(parts, 'gpu');
    const psu = firstOf(parts, 'psu');
    const pcCase = firstOf(parts, 'case');

    // 1. Processeur <-> carte mère (socket)
    if (cpu && mobo && cpu.socket !== mobo.socket) {
        errors.push({
            msg: `${cpu.name} (socket ${cpu.socket}) ne se monte pas sur ${mobo.name} (socket ${mobo.socket}).`,
            names: [cpu.name, mobo.name]
        });
    }

    // 2. RAM <-> carte mère (type de mémoire)
    let ramVsMoboOk = true;
    if (ram && mobo && ram.ramType !== mobo.ramType) {
        ramVsMoboOk = false;
        errors.push({
            msg: `${ram.name} est de la ${ram.ramType}, mais ${mobo.name} n'accepte que de la ${mobo.ramType}.`,
            names: [ram.name, mobo.name]
        });
    }

    // 3. RAM <-> processeur (évite le doublon avec la règle précédente)
    if (ram && cpu && ramVsMoboOk && !cpu.ramTypes.includes(ram.ramType)) {
        errors.push({
            msg: `${cpu.name} ne gère pas la ${ram.ramType} (types acceptés : ${cpu.ramTypes.join(' / ')}).`,
            names: [ram.name, cpu.name]
        });
    }

    // 4. Carte mère <-> boîtier (format)
    if (mobo && pcCase && !pcCase.formFactors.includes(mobo.formFactor)) {
        errors.push({
            msg: `${mobo.name} est au format ${mobo.formFactor}, que ${pcCase.name} ne peut pas accueillir.`,
            names: [mobo.name, pcCase.name]
        });
    }

    // 5. Carte graphique <-> boîtier (longueur)
    if (gpu && pcCase && gpu.length > pcCase.maxGpuLength) {
        errors.push({
            msg: `${gpu.name} mesure environ ${gpu.length} mm, mais ${pcCase.name} accepte au maximum ${pcCase.maxGpuLength} mm.`,
            names: [gpu.name, pcCase.name]
        });
    }

    // 6. Carte graphique <-> alimentation (simple avertissement : c'est une recommandation)
    if (gpu && psu && psu.watts < gpu.psuReco) {
        warnings.push({
            msg: `${gpu.name} demande une alimentation d'au moins ${gpu.psuReco} W (recommandation du fabricant), et ${psu.name} fait ${psu.watts} W.`,
            names: [gpu.name, psu.name]
        });
    }

    // 7. Vérification finale (page panier uniquement)
    if (opts.final && cpu && cpu.noIgpu && !gpu) {
        warnings.push({
            msg: `${cpu.name} n'a pas de graphique intégré : il faut ajouter une carte graphique pour avoir de l'image.`,
            names: [cpu.name]
        });
    }

    return { errors, warnings };
}

// --- Test avant ajout au panier ---
// Renvoie { errors: [str], warnings: [str], replaced: item|null }
window.checkAddToCart = function (cart, name) {
    const product = PRODUCTS[name];
    if (!product) return { errors: [], warnings: [], replaced: null };

    // Un seul composant par catégorie : l'ancien serait remplacé
    const replaced = cart.find(i => PRODUCTS[i.name] && PRODUCTS[i.name].cat === product.cat) || null;
    const others = cart.filter(i => i !== replaced);
    const parts = partsFromCart(others).concat([Object.assign({ name: name }, product)]);

    const result = analyze(parts);
    const concerned = issue => issue.names.includes(name);

    return {
        errors: result.errors.filter(concerned).map(i => i.msg),
        warnings: result.warnings.filter(concerned).map(i => i.msg),
        replaced: replaced
    };
};

// --- Test global du panier (page panier) ---
window.checkCart = function (cart) {
    const result = analyze(partsFromCart(cart), { final: true });
    return {
        errors: result.errors.map(i => i.msg),
        warnings: result.warnings.map(i => i.msg)
    };
};

window.getCategoryLabel = function (name) {
    const p = PRODUCTS[name];
    return p ? CATEGORIES[p.cat] : '';
};
