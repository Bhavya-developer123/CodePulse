
const loginSection =
    document.getElementById("loginSection");

const dashboard =
    document.getElementById("dashboard");

const message =
    document.getElementById("message");

const loginButton =
    document.getElementById("loginButton");

const logoutButton =
    document.getElementById("logoutButton");

function sendMessage(data) {
    return new Promise((resolve, reject) => {

        chrome.runtime.sendMessage(data, response => {

            if (chrome.runtime.lastError) {
                reject(
                    new Error(chrome.runtime.lastError.message)
                );
                return;
            }

            resolve(response);
        });
    });
}

async function updateUI() {

    try {

        const status = await sendMessage({
            type: "GET_STATUS"
        });

        if (status.loggedIn) {

            loginSection.classList.add("hidden");
            dashboard.classList.remove("hidden");

            document.getElementById("queueStatus")
                .innerText =
                "Pending synchronization: " +
                status.queued;

        } else {

            loginSection.classList.remove("hidden");
            dashboard.classList.add("hidden");
        }

    } catch (error) {

        message.innerText = error.message;
    }
}

loginButton.addEventListener("click", async () => {

    const email =
        document.getElementById("email").value.trim();

    const password =
        document.getElementById("password").value;

    if (!email || !password) {

        message.innerText =
            "Please enter your email and password.";

        return;
    }

    loginButton.disabled = true;
    loginButton.innerText = "Logging in...";
    message.innerText = "";

    try {

        const response = await sendMessage({
            type: "LOGIN",
            email: email,
            password: password
        });

        if (!response.success) {
            throw new Error(response.message);
        }

        message.innerText = "Login successful.";

        await updateUI();

    } catch (error) {

        message.innerText = error.message;

    } finally {

        loginButton.disabled = false;
        loginButton.innerText = "Login";
    }
});

logoutButton.addEventListener("click", async () => {

    try {

        await sendMessage({ type: "LOGOUT" });

        await updateUI();

        message.innerText = "Logged out successfully.";

    } catch (error) {

        message.innerText = error.message;
    }
});

updateUI();
