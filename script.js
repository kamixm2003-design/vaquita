// 1. Data Vectors (Arrays) - All pages must have data in a vector 
let products = [
    { id: 'P001', name: 'Leche Entera 1L', price: 1.50, stock: 100 },
    { id: 'P002', name: 'Yogur Natural 500g', price: 0.85, stock: 50 },
    { id: 'P003', name: 'Queso Fresco 400g', price: 2.20, stock: 75 }
];

let employees = [
    { id: 'E101', name: 'Ana López', position: 'Gerente', storeCode: 'T01' },
    { id: 'E102', name: 'Carlos Ruiz', position: 'Vendedor', storeCode: 'T02' }
];

let stores = [
    { id: 'T01', name: 'Tienda Central', address: 'Av. Principal 123' },
    { id: 'T02', name: 'Sucursal Zona 5', address: 'Calle 5ta, No. 20' }
];

// 2. Uniqueness Check 
function isDuplicate(entity, id) {
    const vector = entity === 'product' ? products : (entity === 'employee' ? employees : stores);
    return vector.some(item => item.id === id);
}

// 3. Save Function (Guardar) 
function saveData(entity, formData) {
    const id = formData.get('id');
    if (isDuplicate(entity, id)) {
        alert(`Error: El ID ${id} ya existe. No se permite duplicar.`);
        return false;
    }

    const newItem = { id: id };
    for (const [key, value] of formData.entries()) {
        // Automatically convert relevant values to numbers
        if (key !== 'id') newItem[key] = (key === 'price' || key === 'stock') ? Number(value) : value;
    }
    
    if (entity === 'product') products.push(newItem);
    else if (entity === 'employee') employees.push(newItem);
    else if (entity === 'store') stores.push(newItem);
    
    alert(`${entity.charAt(0).toUpperCase() + entity.slice(1)} guardado exitosamente.`);
    return true;
}

// 4. Delete Function (Eliminar) 
function deleteItem(entity, id) {
    if (!confirm(`¿Está seguro de eliminar el ${entity} con ID: ${id}?`)) return;

    if (entity === 'product') {
        products = products.filter(p => p.id !== id);
    } else if (entity === 'employee') {
        employees = employees.filter(e => e.id !== id);
    } else if (entity === 'store') {
        stores = stores.filter(s => s.id !== id);
    }
    
    alert(`${entity.charAt(0).toUpperCase() + entity.slice(1)} eliminado exitosamente.`);
    // After deletion, reload the list on the current page
    displayData(entity);
}

// 5. Search Function (Buscar) 
function searchData(entity, query) {
    const vector = entity === 'product' ? products : (entity === 'employee' ? employees : stores);
    if (!query) return vector;
    
    const lowerQuery = query.toLowerCase();
    return vector.filter(item => 
        Object.values(item).some(value => 
            String(value).toLowerCase().includes(lowerQuery)
        )
    );
}

// --- Data Entry Specific Logic (Used in data_entry.html) ---

function loadForm(entity) {
    const container = document.getElementById('data-form-container');
    container.innerHTML = '';
    if (!entity) return;

    // Generates the appropriate form structure
    let formHTML = `<form id="form-${entity}" onsubmit="event.preventDefault(); handleSubmit('${entity}')">`;
    formHTML += `<h3>Ingresar Nuevo ${entity.charAt(0).toUpperCase() + entity.slice(1)}</h3>`;
    formHTML += `<input type="text" name="id" placeholder="ID (ej. P004/E103/T03)" required>`;
    
    // Add necessary data fields for each vector [cite: 16]
    if (entity === 'product') {
        formHTML += `<input type="text" name="name" placeholder="Nombre" required>`;
        formHTML += `<input type="number" name="price" placeholder="Precio" step="0.01" required>`;
        formHTML += `<input type="number" name="stock" placeholder="Stock" required>`;
    } else if (entity === 'employee') {
        formHTML += `<input type="text" name="name" placeholder="Nombre" required>`;
        formHTML += `<input type="text" name="position" placeholder="Cargo" required>`;
        formHTML += `<input type="text" name="storeCode" placeholder="Código Tienda" required>`;
    } else if (entity === 'store') {
        formHTML += `<input type="text" name="name" placeholder="Nombre" required>`;
        formHTML += `<input type="text" name="address" placeholder="Dirección" required>`;
    }

    formHTML += `<button type="submit">Guardar </button>`;
    formHTML += `</form>`;
    
    container.innerHTML = formHTML;
}

function handleSubmit(entity) {
    const form = document.getElementById(`form-${entity}`);
    const formData = new FormData(form);
    if (saveData(entity, formData)) {
        form.reset(); // Clear form on successful save
    }
}

// --- Management Pages Display Logic ---

function displayData(entity, data = null) {
    const vector = data || (entity === 'product' ? products : (entity === 'employee' ? employees : stores));
    const containerId = `${entity}-list-container`;
    const container = document.getElementById(containerId);
    if (!container) return;

    let tableHTML = `
        <div class="search-container">
            <input type="text" id="search-input-${entity}" placeholder="Buscar en ${entity}..." onkeyup="handleSearch('${entity}')">
        </div>
        <table>
            <thead><tr>
    `;
    
    // Add headers dynamically
    if (vector.length > 0) {
        const headers = Object.keys(vector[0]);
        headers.forEach(header => tableHTML += `<th>${header.charAt(0).toUpperCase() + header.slice(1)}</th>`);
    }
    tableHTML += `<th>Acciones</th></tr></thead><tbody>`;

    // Add rows with Delete button 
    vector.forEach(item => {
        tableHTML += '<tr>';
        Object.values(item).forEach(value => tableHTML += `<td>${value}</td>`);
        tableHTML += `<td>
            <button class="delete-btn" onclick="deleteItem('${entity}', '${item.id}')">Eliminar </button>
        </td>`;
        tableHTML += '</tr>';
    });

    tableHTML += '</tbody></table>';
    container.innerHTML = tableHTML;
    
    // For products page, also populate the purchase dropdown
    if (entity === 'product' && document.getElementById('select-product-to-buy')) {
        const select = document.getElementById('select-product-to-buy');
        select.innerHTML = '<option value="">Seleccione Producto</option>';
        products.forEach(p => {
            select.innerHTML += `<option value="${p.id}">${p.name} (Precio: $${p.price.toFixed(2)})</option>`;
        });
    }
}

function handleSearch(entity) {
    const query = document.getElementById(`search-input-${entity}`).value;
    const results = searchData(entity, query);
    displayData(entity, results);
}

// --- Purchase Flow and Shipping Note Logic (Used in products_management.html and shipping_note.html) ---

function generateShippingNote() {
    const buyerName = document.getElementById('buyer-name').value;
    const productId = document.getElementById('select-product-to-buy').value;
    const quantity = Number(document.getElementById('purchase-quantity').value); // Select quantity of product 

    if (!buyerName || !productId || quantity <= 0) {
        alert('Por favor, complete el nombre del comprador, seleccione un producto y la cantidad.');
        return;
    }

    const product = products.find(p => p.id === productId);
    if (!product) {
        alert('Producto no encontrado.');
        return;
    }
    if (quantity > product.stock) {
        alert(`Stock insuficiente. Solo quedan ${product.stock} unidades de ${product.name}.`);
        return;
    }
    
    // Update stock (for vector persistence on this session)
    product.stock -= quantity;

    // Pass data to the new page via URL parameters 
    const params = new URLSearchParams({
        buyer: encodeURIComponent(buyerName),
        prodId: productId,
        qty: quantity,
        price: product.price,
        prodName: encodeURIComponent(product.name)
    });
    
    // Redirect to the new Shipping Note page 
    window.location.href = 'shipping_note.html?' + params.toString();
}

function displayShippingNote() {
    const noteDetails = document.getElementById('shipping-note-details');
    if (!noteDetails) return;
    
    const params = new URLSearchParams(window.location.search);
    
    const buyerName = decodeURIComponent(params.get('buyer')); // Datos del comprador 
    const productName = decodeURIComponent(params.get('prodName'));
    const quantity = Number(params.get('qty'));
    const price = Number(params.get('price'));
    
    if (!buyerName || !productName || !quantity) {
        noteDetails.innerHTML = '<p>Error al cargar la Nota de Envío. Datos incompletos.</p>';
        return;
    }

    const subtotal = price * quantity;
    const taxRate = 0.12; // Example 12% tax
    const tax = subtotal * taxRate;
    const totalToPay = subtotal + tax; // Total a pagar 

    // Mostrar en una nueva página de Nota de envió 
    noteDetails.innerHTML = `
        <p><strong>Comprador:</strong> ${buyerName} </p>
        <p><strong>Producto:</strong> ${productName}</p>
        <p><strong>Cantidad:</strong> ${quantity}</p>
        <p><strong>Precio Unitario:</strong> $${price.toFixed(2)}</p>
        <hr>
        <p><strong>Subtotal:</strong> $${subtotal.toFixed(2)}</p>
        <p><strong>Impuesto (12%):</strong> $${tax.toFixed(2)}</p>
        <h3>Total a Pagar: $${totalToPay.toFixed(2)} </h3>
    `;
}