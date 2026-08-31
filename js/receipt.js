// ===============================
// CARTSHARE RECEIPT
// ===============================

// Get user and room
const user = localStorage.getItem("cartshare_user");
const room = localStorage.getItem("cartshare_room");


// Check login
if (!user || !room) {
    window.location.href = "index.html";
}


// Get room data
const roomKey = "cartshare_room_" + room;

const savedData = localStorage.getItem(roomKey);

const roomData = savedData
    ? JSON.parse(savedData)
    : {
        cart: [],
        participants: [],
        activities: []
    };


// ===============================
// ROOM INFORMATION
// ===============================

document.getElementById("receiptRoom").innerText = room;

document.getElementById("receiptDate").innerText =
    new Date().toLocaleString();


// ===============================
// RECEIPT ITEMS
// ===============================

const receiptItems =
    document.getElementById("receiptItems");

let total = 0;


// Check if cart is empty
if (roomData.cart.length === 0) {

    receiptItems.innerHTML = `
        <tr>
            <td colspan="5" class="text-center text-muted">
                No items in the cart
            </td>
        </tr>
    `;

}


// Display cart items
roomData.cart.forEach(function(item) {

    const itemTotal =
        item.price * item.quantity;

    total += itemTotal;


    const row =
        document.createElement("tr");


    row.innerHTML = `

        <td>
            ${escapeHTML(item.name)}
        </td>

        <td>
            ${escapeHTML(item.addedBy)}
        </td>

        <td>
            ${item.quantity}
        </td>

        <td>
            ₹${item.price.toFixed(2)}
        </td>

        <td>
            ₹${itemTotal.toFixed(2)}
        </td>

    `;


    receiptItems.appendChild(row);

});


// ===============================
// TOTAL
// ===============================

document.getElementById("receiptTotal").innerText =
    total.toFixed(2);


// ===============================
// SECURITY FUNCTION
// ===============================

function escapeHTML(value) {

    return String(value)

        .replaceAll("&", "&amp;")

        .replaceAll("<", "&lt;")

        .replaceAll(">", "&gt;")

        .replaceAll('"', "&quot;")

        .replaceAll("'", "&#039;");

}