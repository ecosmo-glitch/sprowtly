// Register form
document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("sprowtly-register");
    const result = document.getElementById("account-result");

    // Show a message under the form.
    function message(text, error) {
        result.textContent = text;
        result.className = error ? "error" : "";
    }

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

    // Handle the register form.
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

            const name = document.getElementById("account-name").value.trim();
            const confirm = document.getElementById("confirm-password").value;

            if (name === "") {
                message("Enter your name or your nonprofit's name.", true);
                return;
            }
            if (password.trim() === "") {
                message("Your password cannot contain only spaces.", true);
                return;
            }
            if (password !== confirm) {
                message("The passwords do not match. Try again.", true);
                return;
            }
            if (saved) {
                message("This email already has that account type. Try logging in.", true);
                return;
            }

            const salt = crypto.randomUUID();
            const check = await passwordCheck(password, salt);
            const account = { name: name, salt: salt, check: check };
            localStorage.setItem(accountKey, JSON.stringify(account));
            form.reset();
            message("Your " + role.toLowerCase() + " account is ready. Use the Log in link below.", false);
        } catch (error) {
            message("Unable to access this account. Check your browser storage settings.", true);
        } finally {
            button.disabled = false;
        }
    });
});
