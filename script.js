// ================================================================
//  Cashier Calculator
// ================================================================

// ----- Product data (Admin) -----
// Two "parallel" arrays: the product at index 0 has the price at index 0, etc.
let productNames = [];
let productPrices = [];   // null means "no price set yet"

// ----- Cart data (Checkout) -----
// Same idea: cartIndexes[i] points to a product, cartUnits[i] is how many.
let cartIndexes = [];
let cartUnits = [];

const TAX_RATE = 0.05;   // 5% tax
const MAX_UNITS = 9;     // max units of any one product

// ----- Grab the HTML elements we need -----
const productNameInput = document.getElementById("productName");
const productPriceInput = document.getElementById("productPrice");
const adminProductList = document.getElementById("adminProductList");
const checkoutProductList = document.getElementById("checkoutProductList");
const unitInput = document.getElementById("unit");
const adminMessage = document.getElementById("adminMessage");
const checkoutMessage = document.getElementById("checkoutMessage");
const receiptOutput = document.getElementById("receiptOutput");


// ================================================================
//  ADMIN
// ================================================================

// Add a new product to the productNames array
function addProduct() {
    const name = productNameInput.value.trim();

    if (name === "") {
        adminMessage.textContent = "Please type a product name.";
        return;
    }

    // Don't allow the same product twice (ignore upper/lower case)
    for (let i = 0; i < productNames.length; i++) {
        if (productNames[i].toLowerCase() === name.toLowerCase()) {
            adminMessage.textContent = name + " already exists.";
            return;
        }
    }

    productNames.push(name);
    productPrices.push(null);   // no price yet

    productNameInput.value = "";
    adminMessage.textContent = name + " added. Now give it a price.";
    updateDropdowns();

    // Select the new product in the Admin list so it's ready for a price
    adminProductList.value = productNames.length - 1;
}

// Set the price for the product selected in the Admin drop-down
function addPrice() {
    if (productNames.length === 0) {
        adminMessage.textContent = "Add a product first.";
        return;
    }

    const index = Number(adminProductList.value);
    const price = parseFloat(productPriceInput.value);

    if (isNaN(price) || price <= 0) {
        adminMessage.textContent = "Please enter a price greater than 0.";
        return;
    }

    productPrices[index] = price;

    productPriceInput.value = "";
    adminMessage.textContent = productNames[index] + " is now $" + price.toFixed(2) + "/unit.";
    updateDropdowns();
    adminProductList.value = index;   // keep the same product selected
}

// Rebuild both drop-down menus from the arrays
function updateDropdowns() {
    adminProductList.innerHTML = "";
    checkoutProductList.innerHTML = "";

    for (let i = 0; i < productNames.length; i++) {
        // Admin list: just the name
        const adminOption = document.createElement("option");
        adminOption.value = i;
        adminOption.textContent = productNames[i];
        adminProductList.appendChild(adminOption);

        // Checkout list: name + price per unit
        const checkoutOption = document.createElement("option");
        checkoutOption.value = i;
        if (productPrices[i] === null) {
            checkoutOption.textContent = productNames[i] + " (no price)";
        } else {
            checkoutOption.textContent = productNames[i] + " $" + productPrices[i].toFixed(2) + "/unit";
        }
        checkoutProductList.appendChild(checkoutOption);
    }
}


// ================================================================
//  CHECKOUT
// ================================================================

// Clear the cart and the old receipt
function newTransaction() {
    cartIndexes = [];
    cartUnits = [];
    unitInput.value = 1;
    receiptOutput.innerHTML = "";
    checkoutMessage.textContent = "New transaction started.";
}

// A number button (1-9) was clicked: show that number in the Unit box
function setUnits(event) {
    unitInput.value = event.target.dataset.number;
}

// Put the selected product and number of units into the cart
function addToCart() {
    if (productNames.length === 0) {
        checkoutMessage.textContent = "There are no products yet. Add one in Admin.";
        return;
    }

    const index = Number(checkoutProductList.value);
    const units = Number(unitInput.value);

    if (productPrices[index] === null) {
        checkoutMessage.textContent = productNames[index] + " has no price yet.";
        return;
    }

    // If the product is already in the cart, add to its units instead
    const position = cartIndexes.indexOf(index);

    if (position !== -1) {
        const newTotal = cartUnits[position] + units;
        if (newTotal > MAX_UNITS) {
            checkoutMessage.textContent = "Max " + MAX_UNITS + " units of " + productNames[index] +
                ". You already have " + cartUnits[position] + ".";
            return;
        }
        cartUnits[position] = newTotal;
    } else {
        cartIndexes.push(index);
        cartUnits.push(units);
    }

    checkoutMessage.textContent = units + " x " + productNames[index] + " added to cart.";
    unitInput.value = 1;
}

// Take the payment and show the receipt
function pay() {
    if (cartIndexes.length === 0) {
        checkoutMessage.textContent = "The cart is empty.";
        return;
    }

    showReceipt();
    checkoutMessage.textContent = "Payment received. Thank you!";

    // Empty the cart so the same items can't be paid for twice
    cartIndexes = [];
    cartUnits = [];
}


// ================================================================
//  RECEIPT
// ================================================================

function showReceipt() {
    const now = new Date();
    const date = now.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
    const time = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

    let subtotal = 0;
    let rows = "";

    // One table row per product in the cart
    for (let i = 0; i < cartIndexes.length; i++) {
        const name = productNames[cartIndexes[i]];
        const price = productPrices[cartIndexes[i]];
        const units = cartUnits[i];
        const lineTotal = price * units;

        subtotal += lineTotal;

        rows += "<tr>" +
                    "<td>" + name + "</td>" +
                    "<td>" + price.toFixed(2) + "</td>" +
                    "<td>" + units + "</td>" +
                    "<td>" + lineTotal.toFixed(2) + "</td>" +
                "</tr>";
    }

    // Round tax to the nearest cent, then add it to the subtotal
    const tax = Math.round(subtotal * TAX_RATE * 100) / 100;
    const amountDue = subtotal + tax;

    receiptOutput.innerHTML =
        "<div class='receipt-box'>" +
            "<p>Date: " + date + "</p>" +
            "<p>Time: " + time + "</p>" +
            "<table class='receipt-table'>" +
                "<tr><th>Product</th><th>$/unit</th><th>Unit(s)</th><th>Price</th></tr>" +
                rows +
            "</table>" +
            "<div class='receipt-totals'>" +
                "<p>Total Price: " + subtotal.toFixed(2) + "</p>" +
                "<p>Taxes (5%): " + tax.toFixed(2) + "</p>" +
                "<p class='amount-due'>Amount Due: " + amountDue.toFixed(2) + "</p>" +
            "</div>" +
        "</div>";
}


// ================================================================
//  CONNECT BUTTONS TO FUNCTIONS
// ================================================================

document.getElementById("addProductBtn").addEventListener("click", addProduct);
document.getElementById("addPriceBtn").addEventListener("click", addPrice);
document.getElementById("newTransactionBtn").addEventListener("click", newTransaction);
document.getElementById("addToCartBtn").addEventListener("click", addToCart);
document.getElementById("payBtn").addEventListener("click", pay);

// Give all 9 number buttons the same click function
const numberButtons = document.querySelectorAll(".num-btn");
for (let i = 0; i < numberButtons.length; i++) {
    numberButtons[i].addEventListener("click", setUnits);
}
