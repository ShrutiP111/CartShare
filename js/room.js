// ===============================
// CARTSHARE ROOM JAVASCRIPT
// ===============================


// ===============================
// GET LOGGED-IN USER
// ===============================

let currentUser = localStorage.getItem("cartshare_user");


// Remove invalid user values
if (
    !currentUser ||
    currentUser === "null" ||
    currentUser === "undefined" ||
    currentUser.trim() === ""
) {

    localStorage.removeItem("cartshare_user");

    window.location.href = "index.html";

} else {

    currentUser = currentUser.trim();

}


// ===============================
// ROOM SETUP
// ===============================

let currentRoom =
    localStorage.getItem("cartshare_room");


// Create or Join Room
if (!currentRoom) {

    const createRoom = confirm(
        "Do you want to create a new room?\n\n" +
        "OK = Create Room\n" +
        "Cancel = Join Existing Room"
    );


    if (createRoom) {

        // Generate unique room code
        currentRoom =
            "CART-" +
            Math.random()
                .toString(36)
                .substring(2, 7)
                .toUpperCase();

    } else {

        currentRoom = prompt(
            "Enter Room Code:"
        );


        if (!currentRoom) {

            window.location.href =
                "index.html";

        }


        currentRoom =
            currentRoom
                .trim()
                .toUpperCase();

    }


    localStorage.setItem(
        "cartshare_room",
        currentRoom
    );

}


// ===============================
// ROOM STORAGE
// ===============================

function getRoomKey() {

    return "cartshare_room_" + currentRoom;

}


// ===============================
// GET ROOM DATA
// ===============================

function getRoomData() {

    const savedData =
        localStorage.getItem(
            getRoomKey()
        );


    if (savedData) {

        try {

            const data =
                JSON.parse(savedData);


            // Make sure all arrays exist
            if (!Array.isArray(data.cart)) {

                data.cart = [];

            }


            if (!Array.isArray(data.participants)) {

                data.participants = [];

            }


            if (!Array.isArray(data.activities)) {

                data.activities = [];

            }


            // Remove invalid participants
            data.participants =
                data.participants.filter(
                    function(name) {

                        return (
                            name &&
                            name !== "null" &&
                            name !== "undefined" &&
                            String(name).trim() !== ""
                        );

                    }
                );


            return data;

        } catch (error) {

            console.log(
                "Invalid room data. Creating new room data."
            );

        }

    }


    return {

        cart: [],

        participants: [],

        activities: []

    };

}


// ===============================
// SAVE ROOM DATA
// ===============================

function saveRoom(data) {

    localStorage.setItem(
        getRoomKey(),
        JSON.stringify(data)
    );


    renderAll();

}


// ===============================
// ADD PARTICIPANT
// ===============================

function addParticipant() {

    const data =
        getRoomData();


    // Remove invalid participants
    data.participants =
        data.participants.filter(
            function(name) {

                return (
                    name &&
                    name !== "null" &&
                    name !== "undefined" &&
                    String(name).trim() !== ""
                );

            }
        );


    // Add current user
    if (
        currentUser &&
        currentUser !== "null" &&
        currentUser !== "undefined" &&
        !data.participants.includes(currentUser)
    ) {

        data.participants.push(
            currentUser
        );


        data.activities.unshift({

            text:
                currentUser +
                " joined the room",

            time:
                new Date().toLocaleString()

        });

    }


    localStorage.setItem(
        getRoomKey(),
        JSON.stringify(data)
    );

}


// ===============================
// ADD ITEM
// ===============================

const itemForm =
    document.getElementById(
        "itemForm"
    );


if (itemForm) {

    itemForm.addEventListener(
        "submit",
        function(event) {

            event.preventDefault();


            const itemName =
                document
                    .getElementById("itemName")
                    .value
                    .trim();


            const itemPrice =
                parseFloat(
                    document
                        .getElementById("itemPrice")
                        .value
                );


            const itemQuantity =
                parseInt(
                    document
                        .getElementById("itemQuantity")
                        .value
                );


            // Validate
            if (
                !itemName ||
                isNaN(itemPrice) ||
                itemPrice <= 0 ||
                isNaN(itemQuantity) ||
                itemQuantity <= 0
            ) {

                alert(
                    "Please enter valid item details."
                );

                return;

            }


            const data =
                getRoomData();


            const newItem = {

                id:
                    Date.now().toString(),

                name:
                itemName,

                price:
                itemPrice,

                quantity:
                itemQuantity,

                addedBy:
                currentUser

            };


            data.cart.push(
                newItem
            );


            data.activities.unshift({

                text:
                    currentUser +
                    " added " +
                    itemName,

                time:
                    new Date().toLocaleString()

            });


            saveRoom(data);


            // Clear form
            document
                .getElementById("itemForm")
                .reset();


            document
                .getElementById("itemQuantity")
                .value = 1;

        }
    );

}


// ===============================
// RENDER CART
// ===============================

function renderCart() {

    const data =
        getRoomData();


    const container =
        document.getElementById(
            "cartContainer"
        );


    if (!container) {

        return;

    }


    container.innerHTML = "";


    // Empty cart
    if (data.cart.length === 0) {

        container.innerHTML = `

            <div class="text-center p-5 text-muted">

                <div style="font-size:40px;">
                    🛒
                </div>

                <p class="mt-2 mb-0">
                    Your cart is empty
                </p>

                <small>
                    Add your first item above
                </small>

            </div>

        `;


        updateTotal();

        return;

    }


    // Render every item
    data.cart.forEach(
        function(item) {

            const itemTotal =
                item.price *
                item.quantity;


            const div =
                document.createElement(
                    "div"
                );


            div.className =
                "cart-item d-flex justify-content-between align-items-center";


            div.innerHTML = `

                <div class="item-info">

                    <h6 class="mb-1">

                        ${escapeHTML(
                item.name
            )}

                    </h6>


                    <small class="text-muted">

                        Added by
                        ${escapeHTML(
                item.addedBy
            )}

                    </small>


                    <div class="mt-1">

                        ₹${item.price.toFixed(2)}
                        each

                    </div>

                </div>


                <div class="d-flex align-items-center gap-2">

                    <button
                        class="btn btn-sm btn-outline-secondary"
                        onclick="changeQuantity('${item.id}', -1)">

                        −

                    </button>


                    <strong>
                        ${item.quantity}
                    </strong>


                    <button
                        class="btn btn-sm btn-outline-secondary"
                        onclick="changeQuantity('${item.id}', 1)">

                        +

                    </button>


                    <strong class="ms-3">

                        ₹${itemTotal.toFixed(2)}

                    </strong>


                    <button
                        class="btn btn-sm btn-danger ms-2"
                        onclick="removeItem('${item.id}')">

                        🗑️

                    </button>

                </div>

            `;


            container.appendChild(
                div
            );

        }
    );


    updateTotal();

}


// ===============================
// CHANGE QUANTITY
// ===============================

function changeQuantity(
    id,
    amount
) {

    const data =
        getRoomData();


    const item =
        data.cart.find(
            function(item) {

                return item.id === id;

            }
        );


    if (!item) {

        return;

    }


    item.quantity += amount;


    // Remove if quantity becomes 0
    if (item.quantity <= 0) {

        removeItem(id);

        return;

    }


    data.activities.unshift({

        text:
            currentUser +
            " changed quantity of " +
            item.name,

        time:
            new Date().toLocaleString()

    });


    saveRoom(data);

}


// ===============================
// REMOVE ITEM
// ===============================

function removeItem(id) {

    const data =
        getRoomData();


    const index =
        data.cart.findIndex(
            function(item) {

                return item.id === id;

            }
        );


    if (index === -1) {

        return;

    }


    const removedItem =
        data.cart[index];


    data.cart.splice(
        index,
        1
    );


    data.activities.unshift({

        text:
            currentUser +
            " removed " +
            removedItem.name,

        time:
            new Date().toLocaleString()

    });


    saveRoom(data);

}


// ===============================
// UPDATE TOTAL
// ===============================

function updateTotal() {

    const data =
        getRoomData();


    const total =
        data.cart.reduce(
            function(sum, item) {

                return (
                    sum +
                    item.price *
                    item.quantity
                );

            },
            0
        );


    const totalElement =
        document.getElementById(
            "cartTotal"
        );


    if (totalElement) {

        totalElement.innerText =
            "₹" +
            total.toFixed(2);

    }

}


// ===============================
// PARTICIPANTS
// ===============================

function renderParticipants() {

    const data =
        getRoomData();


    const list =
        document.getElementById(
            "participants"
        );


    if (!list) {

        return;

    }


    list.innerHTML = "";


    // Remove invalid names again
    data.participants =
        data.participants.filter(
            function(name) {

                return (
                    name &&
                    name !== "null" &&
                    name !== "undefined" &&
                    String(name).trim() !== ""
                );

            }
        );


    if (data.participants.length === 0) {

        list.innerHTML = `

            <li class="list-group-item text-muted">

                No participants yet

            </li>

        `;

        return;

    }


    data.participants.forEach(
        function(name) {

            const li =
                document.createElement(
                    "li"
                );


            li.className =
                "list-group-item";


            li.innerHTML =
                "👤 " +
                escapeHTML(name);


            list.appendChild(
                li
            );

        }
    );

}


// ===============================
// ACTIVITY LOG
// ===============================

function renderActivities() {

    const data =
        getRoomData();


    const log =
        document.getElementById(
            "activityLog"
        );


    if (!log) {

        return;

    }


    log.innerHTML = "";


    data.activities
        .slice(0, 20)
        .forEach(
            function(activity) {

                const div =
                    document.createElement(
                        "div"
                    );


                div.className =
                    "activity";


                div.innerHTML = `

                    <div>

                        ${escapeHTML(
                    activity.text
                )}

                    </div>


                    <small>

                        ${escapeHTML(
                    activity.time
                )}

                    </small>

                `;


                log.appendChild(
                    div
                );

            }
        );

}


// ===============================
// RENDER EVERYTHING
// ===============================

function renderAll() {

    const welcomeUser =
        document.getElementById(
            "welcomeUser"
        );


    if (welcomeUser) {

        welcomeUser.innerText =
            "Hi, " + currentUser;

    }


    const roomCode =
        document.getElementById(
            "roomCode"
        );


    if (roomCode) {

        roomCode.innerText =
            currentRoom;

    }


    renderCart();

    renderParticipants();

    renderActivities();

}


// ===============================
// COPY ROOM CODE
// ===============================

function copyRoomCode() {

    if (
        navigator.clipboard &&
        navigator.clipboard.writeText
    ) {

        navigator.clipboard
            .writeText(currentRoom)
            .then(
                function() {

                    alert(
                        "Room code copied: " +
                        currentRoom
                    );

                }
            )
            .catch(
                function() {

                    alert(
                        "Room Code: " +
                        currentRoom
                    );

                }
            );

    } else {

        alert(
            "Room Code: " +
            currentRoom
        );

    }

}


// ===============================
// GENERATE RECEIPT
// ===============================

function generateReceipt() {

    window.location.href =
        "receipt.html";

}


// ===============================
// LEAVE ROOM
// ===============================

function leaveRoom() {

    const confirmLeave =
        confirm(
            "Are you sure you want to leave this room?"
        );


    if (!confirmLeave) {

        return;

    }


    localStorage.removeItem(
        "cartshare_room"
    );


    window.location.href =
        "index.html";

}


// ===============================
// SECURITY
// ===============================

function escapeHTML(value) {

    return String(value)

        .replaceAll(
            "&",
            "&amp;"
        )

        .replaceAll(
            "<",
            "&lt;"
        )

        .replaceAll(
            ">",
            "&gt;"
        )

        .replaceAll(
            '"',
            "&quot;"
        )

        .replaceAll(
            "'",
            "&#039;"
        );

}


// ===============================
// MULTI-TAB SYNCHRONIZATION
// ===============================

window.addEventListener(
    "storage",
    function(event) {

        if (
            event.key ===
            getRoomKey()
        ) {

            renderAll();

        }

    }
);


// ===============================
// START APPLICATION
// ===============================

addParticipant();

renderAll();