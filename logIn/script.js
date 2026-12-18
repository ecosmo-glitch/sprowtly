// Login form
document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("sprowtly-login");
    const result = document.getElementById("account-result");

    // Show a message under the form.
    function message(text, error) {
        result.textContent = text;
        result.className = error ? "error" : "";
    }

    // Show the account saved for this tab, including after a refresh.
    const logout = document.getElementById("account-logout");

    function showAccount(user) {
        form.hidden = true;
        document.getElementById("register-link").hidden = true;
        logout.hidden = false;
        document.getElementById("login-title").textContent = "Your account";
        document.getElementById("login-intro").textContent = user.role + " account";
        message("Welcome, " + user.name + "!", false);
        const emailLine = document.createElement("p");
        emailLine.textContent = user.email;
        result.appendChild(emailLine);
    }

    try {
        const current = JSON.parse(sessionStorage.getItem("sprowtly-user"));
        if (current && current.name && current.email && current.role) {
            showAccount(current);
        }
    } catch (error) {
        message("Your previous session could not be restored. Please log in again.", true);
    }

    // Signing out clears the current session and keeps the saved account.
    logout.addEventListener("click", function () {
        try {
            sessionStorage.removeItem("sprowtly-user");
            window.location.reload();
        } catch (error) {
            message("Unable to log out. Check your browser storage settings.", true);
        }
    });

    // Create a password check value instead of saving the typed password.
    // This uses the browser's built-in Web Crypto functions.
    async function passwordCheck(password, salt) {
        const encoder = new TextEncoder();
        const key = await crypto.subtle.importKey(
            "raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]
        );
        const settings = {
            name: "PBKDF2",
            hash: "SHA-256",
            salt: encoder.encode(salt),
            iterations: 600000
        };
        const bits = await crypto.subtle.deriveBits(settings, key, 256);
        return Array.from(new Uint8Array(bits)).join("-");
    }

    // Handle the login form.
    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        const role = form.elements.role.value;
        const email = document.getElementById("account-email").value.trim().toLowerCase();
        const password = document.getElementById("account-password").value;
        const accountKey = "sprowtly:" + role + ":" + email;
        const button = form.querySelector("button");

        if (!window.crypto || !window.crypto.subtle) {
            message("Use HTTPS or localhost to access your account.", true);
            return;
        }

        button.disabled = true;
        try {
            const saved = localStorage.getItem(accountKey);

            const account = JSON.parse(saved);
            if (!account || await passwordCheck(password, account.salt) !== account.check) {
                message("Check your account type, email and password.", true);
                return;
            }

            // Assigns a unique ID to each account so applications
            // and service hours can be connected to the correct user.

            const user = {
                id: role + ":" + email,
                name: account.name,
                role: role,
                email: email
            };

            // Saves the currently logged-in user.

            sessionStorage.setItem("sprowtly-user", JSON.stringify(user));

            form.reset();
            if (role === "Volunteer") {

                window.location.href = "../explore.volunteer/explore.html";

            } else if (role === "Nonprofit") {

                window.location.href = "../Dashboard/dashboard.html";

            }

        } catch (error) {
            message("Unable to access this account. Check your browser storage settings.", true);
        } finally {
            button.disabled = false;
        }
    });
});
