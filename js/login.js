document.getElementById("loginForm").addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("userName").value.trim();

    if (name === "") {
        alert("Please enter your name.");
        return;
    }

    localStorage.setItem("cartshare_user", name);

    window.location.href = "room.html";

});