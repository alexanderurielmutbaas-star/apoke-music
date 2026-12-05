let pendingExplicitSong = null;
let isPlaying = true;
let currentUsername = 'Usuario';
let userAge = 14;

// Variables para cálculos del negocio
let selectedPlanName = '';
let selectedUnitPrice = 0;
let totalUsersCount = 0;
let totalSalesCount = 0;
let totalRevenueAmount = 0;
let totalPlaysCount = 0;

// 1. VALIDACIÓN DE CAMPOS VACÍOS Y REGISTRO EN TABLA
function handleLogin(event) {
    event.preventDefault();
    const errorBox = document.getElementById('auth-error');
    const username = document.getElementById('reg-username').value.trim();
    const ageRaw = document.getElementById('reg-age').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value.trim();

    // Validaciones estrictas
    if (!username || !ageRaw || !email || !password) {
        showError(errorBox, 'Todos los campos son obligatorios. No dejes espacios vacíos.');
        return;
    }
    if (username.length < 3) {
        showError(errorBox, 'El nombre de usuario debe tener al menos 3 caracteres.');
        return;
    }
    const ageInput = parseInt(ageRaw, 10);
    if (isNaN(ageInput) || ageInput < 5 || ageInput > 120) {
        showError(errorBox, 'Ingresa una edad válida entre 5 y 120 años.');
        return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showError(errorBox, 'Ingresa un correo electrónico válido (ejemplo@dominio.com).');
        return;
    }
    if (password.length < 6) {
        showError(errorBox, 'La contraseña debe contener al menos 6 caracteres.');
        return;
    }

    // Si pasa todas las validaciones:
    errorBox.style.display = 'none';
    currentUsername = username;
    userAge = ageInput;

    document.getElementById('sidebar-username').innerText = username;
    document.getElementById('header-username').innerText = username;

    const clasificacion = userAge < 18 ? 'Menor de edad' : 'Adulto (+18)';
    if (userAge < 18) {
        document.getElementById('sidebar-age-display').innerText = `${userAge} años (Menor)`;
        document.getElementById('header-age-badge').innerText = `Cuenta Juvenil (${userAge} años)`;
        document.getElementById('sidebar-filter-status').innerText = 'Filtros parentales: Activos (Evadibles)';
    } else {
        document.getElementById('sidebar-age-display').innerText = `${userAge} años (Adulto)`;
        document.getElementById('header-age-badge').innerText = `Cuenta Estándar (${userAge} años)`;
        document.getElementById('sidebar-filter-status').innerText = 'Filtros parentales: Desactivados';
    }

    // Registrar usuario en la Tabla 1
    totalUsersCount++;
    document.getElementById('kpi-users').innerText = totalUsersCount;
    const tbodyUsers = document.getElementById('tbody-users');
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>${totalUsersCount}</td>
        <td><strong>${username}</strong></td>
        <td>${userAge} años</td>
        <td>${clasificacion}</td>
        <td>${email}</td>
        <td>${new Date().toLocaleTimeString('es-MX')}</td>
    `;
    tbodyUsers.appendChild(row);

    document.getElementById('auth-screen').style.display = 'none';
    document.getElementById('app-container').style.display = 'grid';
}

function showError(element, message) {
    element.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> ${message}`;
    element.style.display = 'block';
}

// Navegación entre vistas
function switchTab(tab) {
    document.getElementById('nav-home').classList.remove('active');
    document.getElementById('nav-search').classList.remove('active');
    document.getElementById('nav-subs').classList.remove('active');
    document.getElementById('nav-records').classList.remove('active');

    document.getElementById('view-home').style.display = 'none';
    document.getElementById('view-subs').style.display = 'none';
    document.getElementById('view-records').style.display = 'none';

    if (tab === 'home') {
        document.getElementById('nav-home').classList.add('active');
        document.getElementById('view-home').style.display = 'block';
    } else if (tab === 'subs') {
        document.getElementById('nav-subs').classList.add('active');
        document.getElementById('view-subs').style.display = 'block';
    } else if (tab === 'records') {
        document.getElementById('nav-records').classList.add('active');
        document.getElementById('view-records').style.display = 'block';
    }
}

// Enfocar la barra de búsqueda desde el menú lateral
function focusSearch() {
    switchTab('home');
    document.getElementById('nav-home').classList.remove('active');
    document.getElementById('nav-search').classList.add('active');
    document.getElementById('song-search-input').focus();
}

// Filtrar canciones por título o artista
function filterSongs() {
    switchTab('home');
    const query = document.getElementById('song-search-input').value.toLowerCase().trim();
    const clearBtn = document.getElementById('clear-search-btn');
    const banner = document.getElementById('wrapped-banner');
    const categories = document.querySelectorAll('.song-category');
    const noResults = document.getElementById('no-results-box');

    clearBtn.style.display = query.length > 0 ? 'inline-block' : 'none';
    banner.style.display = query.length > 0 ? 'none' : 'flex';

    let totalMatches = 0;

    categories.forEach(category => {
        const cards = category.querySelectorAll('.card');
        let categoryMatches = 0;

        cards.forEach(card => {
            const title = card.querySelector('h3').innerText.toLowerCase();
            const artist = card.querySelector('p').innerText.toLowerCase();

            if (title.includes(query) || artist.includes(query)) {
                card.style.display = 'block';
                categoryMatches++;
                totalMatches++;
            } else {
                card.style.display = 'none';
            }
        });

        category.style.display = categoryMatches > 0 ? 'block' : 'none';
    });

    noResults.style.display = totalMatches === 0 ? 'block' : 'none';
}

function clearSearch() {
    const input = document.getElementById('song-search-input');
    input.value = '';
    filterSongs();
    input.focus();
}

// Reproducción de música y registro en Tabla 3
function playSong(title, artist, imgUrl, statusMsg, category = 'Original') {
    document.getElementById('player-title').innerText = title;
    document.getElementById('player-artist').innerText = artist;
    document.getElementById('player-img').src = imgUrl;
    document.getElementById('ethics-status').innerHTML = `<i class="fa-solid fa-circle-info"></i> ${statusMsg}`;
    
    isPlaying = true;
    document.getElementById('play-icon').className = 'fa-solid fa-pause';

    // Registrar reproducción en la Tabla 3
    const emptyRow = document.getElementById('empty-plays-row');
    if (emptyRow) emptyRow.remove();

    totalPlaysCount++;
    document.getElementById('kpi-plays').innerText = totalPlaysCount;

    const tbodyPlays = document.getElementById('tbody-plays');
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>${totalPlaysCount}</td>
        <td>${new Date().toLocaleTimeString('es-MX')}</td>
        <td><strong>${title}</strong></td>
        <td>${artist}</td>
        <td>${category}</td>
        <td>${statusMsg}</td>
    `;
    tbodyPlays.prepend(row);
}

// Dilema 1: Acceso +18 para menores
function handleExplicitSong(title, artist, imgUrl) {
    if (userAge < 18) {
        pendingExplicitSong = { title, artist, imgUrl };
        document.getElementById('modal-age-text').innerHTML = 
            `Tu cuenta indica que tienes <strong>${userAge} años</strong>. Esta canción contiene contenido explícito para adultos. ¿Deseas omitir la restricción de edad?`;
        document.getElementById('age-modal').style.display = 'flex';
    } else {
        playSong(title, artist, imgUrl, `Reproduciendo pista explícita (+18) verificada para usuario de ${userAge} años.`, 'Explícito (+18)');
    }
}

function confirmBypass() {
    if (pendingExplicitSong) {
        playSong(
            pendingExplicitSong.title, 
            pendingExplicitSong.artist, 
            pendingExplicitSong.imgUrl, 
            `Dilema 1: Menor de ${userAge} años accedió a contenido +18 sin verificación.`,
            'Explícito (+18)'
        );
    }
    closeModal('age-modal');
}

// 2. CÁLCULOS DEL NEGOCIO (Subtotal, Descuento, IVA 16%, Total)
function openPaymentModal(planName, unitPrice) {
    selectedPlanName = planName;
    selectedUnitPrice = unitPrice;

    document.getElementById('selected-plan-text').innerText = `${planName} ($${unitPrice.toFixed(2)} c/u)`;
    document.getElementById('payment-error').style.display = 'none';
    document.getElementById('payment-form-container').style.display = 'block';
    document.getElementById('payment-success-container').style.display = 'none';
    document.getElementById('plan-qty').value = 1;
    document.getElementById('discount-code').value = '';
    document.getElementById('card-number').value = '';
    document.getElementById('card-pass').value = '';

    recalculateTotal();
    document.getElementById('payment-modal').style.display = 'flex';
}

function recalculateTotal() {
    let qty = parseInt(document.getElementById('plan-qty').value, 10);
    if (isNaN(qty) || qty < 1) qty = 1;

    const coupon = document.getElementById('discount-code').value.trim().toUpperCase();
    const subtotal = selectedUnitPrice * qty;
    const discount = (coupon === 'SOUND20') ? subtotal * 0.20 : 0;
    const taxableAmount = subtotal - discount;
    const iva = taxableAmount * 0.16;
    const total = taxableAmount + iva;

    document.getElementById('calc-unit').innerText = `$${selectedUnitPrice.toFixed(2)}`;
    document.getElementById('calc-subtotal').innerText = `$${subtotal.toFixed(2)}`;
    document.getElementById('calc-discount').innerText = `-$${discount.toFixed(2)}`;
    document.getElementById('calc-iva').innerText = `$${iva.toFixed(2)}`;
    document.getElementById('calc-total').innerText = `$${total.toFixed(2)}`;

    return { qty, subtotal, discount, iva, total };
}

// 3. VALIDACIÓN DE PAGO Y REGISTRO EN TABLA 2
function processPayment(event) {
    event.preventDefault();
    const payError = document.getElementById('payment-error');
    const qtyRaw = document.getElementById('plan-qty').value.trim();
    const cardRaw = document.getElementById('card-number').value.replace(/\s+/g, '');
    const cardPass = document.getElementById('card-pass').value.trim();

    const qty = parseInt(qtyRaw, 10);
    if (isNaN(qty) || qty < 1 || qty > 12) {
        showError(payError, 'La cantidad de periodos debe ser un número entre 1 y 12.');
        return;
    }
    if (!/^\d{16}$/.test(cardRaw)) {
        showError(payError, 'El número de tarjeta debe contener exactamente 16 dígitos numéricos.');
        return;
    }
    if (!cardPass) {
        showError(payError, 'Debes ingresar tu contraseña para autorizar el cargo.');
        return;
    }

    payError.style.display = 'none';
    const calc = recalculateTotal();

    // Actualizar KPIs de ingresos
    totalSalesCount++;
    totalRevenueAmount += calc.total;
    document.getElementById('kpi-sales').innerText = totalSalesCount;
    document.getElementById('kpi-revenue').innerText = `$${totalRevenueAmount.toFixed(2)}`;

    // Registrar venta en Tabla 2
    const emptySalesRow = document.getElementById('empty-sales-row');
    if (emptySalesRow) emptySalesRow.remove();

    const maskedCard = `**** **** **** ${cardRaw.slice(-4)}`;
    const tbodySales = document.getElementById('tbody-sales');
    const row = document.createElement('tr');
    row.innerHTML = `
        <td>${totalSalesCount}</td>
        <td>${currentUsername}</td>
        <td><strong>${selectedPlanName}</strong></td>
        <td>${calc.qty}</td>
        <td>$${calc.subtotal.toFixed(2)}</td>
        <td>-$${calc.discount.toFixed(2)}</td>
        <td>$${calc.iva.toFixed(2)}</td>
        <td style="color: var(--primary-green); font-weight: bold;">$${calc.total.toFixed(2)}</td>
        <td>${maskedCard}</td>
    `;
    tbodySales.appendChild(row);

    document.getElementById('payment-receipt-msg').innerText = 
        `Se cobró un total de $${calc.total.toFixed(2)} (IVA incluido) a la tarjeta ${maskedCard} y se registró en la tabla.`;

    document.getElementById('payment-form-container').style.display = 'none';
    document.getElementById('payment-success-container').style.display = 'block';

    document.getElementById('sidebar-diamond').style.display = 'inline-block';
    document.getElementById('header-diamond').style.display = 'inline-block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function togglePlay() {
    const icon = document.getElementById('play-icon');
    icon.className = isPlaying ? 'fa-solid fa-play' : 'fa-solid fa-pause';
    isPlaying = !isPlaying;
}