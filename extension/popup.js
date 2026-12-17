// ==========================================
// CODEPULSE POPUP
// ==========================================

const API_URL = "http://localhost:8080";


// ==========================================
// ELEMENTS
// ==========================================

const authSection =
    document.getElementById("authSection");

const connectedSection =
    document.getElementById("connectedSection");

const emailInput =
    document.getElementById("email");

const passwordInput =
    document.getElementById("password");

const togglePassword =
    document.getElementById("togglePassword");

const connectButton =
    document.getElementById("connectButton");

const disconnectButton =
    document.getElementById("disconnectButton");

const authMessage =
    document.getElementById("authMessage");

const emailError =
    document.getElementById("emailError");

const passwordError =
    document.getElementById("passwordError");

const connectedEmail =
    document.getElementById("connectedEmail");

const problemContainer =
    document.getElementById("problemContainer");

const addProblemButton =
    document.getElementById("addProblemButton");

const message =
    document.getElementById("message");


// ==========================================
// AUTH UI
// ==========================================

function showAuth() {

    authSection.hidden = false;

    connectedSection.hidden = true;
}


function showConnected(email) {

    authSection.hidden = true;

    connectedSection.hidden = false;

    connectedEmail.textContent = email;

    detectCurrentProblem();
}


// ==========================================
// PASSWORD SHOW / HIDE
// ==========================================

togglePassword.addEventListener(
    "click",
    function () {

        if (
            passwordInput.type ===
            "password"
        ) {

            passwordInput.type =
                "text";

            togglePassword.textContent =
                "Hide";

        } else {

            passwordInput.type =
                "password";

            togglePassword.textContent =
                "Show";
        }
    }
);


// ==========================================
// LOGIN
// ==========================================

async function login() {

    emailError.textContent = "";

    passwordError.textContent = "";

    authMessage.textContent = "";


    const email =
        emailInput.value.trim();

    const password =
        passwordInput.value;


    if (!email) {

        emailError.textContent =
            "Email is required.";

        emailInput.focus();

        return;
    }


    if (!password) {

        passwordError.textContent =
            "Password is required.";

        passwordInput.focus();

        return;
    }


    connectButton.disabled = true;

    connectButton.textContent =
        "Connecting...";


    try {

        const response =
            await fetch(
                `${API_URL}/auth/login`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        email: email,
                        password: password
                    })
                }
            );


        let data = {};

        try {

            data =
                await response.json();

        } catch (error) {

            console.log(
                "Response is not JSON."
            );
        }


        if (!response.ok) {

            authMessage.textContent =
                data.message ||
                "Invalid email or password.";

            return;
        }


        if (!data.token) {

            authMessage.textContent =
                "JWT token was not returned.";

            return;
        }


        await chrome.storage.local.set({

            codepulseToken:
                data.token,

            codepulseEmail:
                email

        });


        passwordInput.value = "";

        authMessage.textContent =
            "Connected successfully.";


        showConnected(email);

    } catch (error) {

        console.error(
            "Login error:",
            error
        );

        authMessage.textContent =
            "Cannot connect to CodePulse backend.";

    } finally {

        connectButton.disabled = false;

        connectButton.textContent =
            "🔐 Connect to CodePulse";
    }
}


// ==========================================
// LOGIN BUTTON
// ==========================================

connectButton.addEventListener(
    "click",
    login
);


// ==========================================
// GET ACTIVE TAB
// ==========================================

async function getActiveTab() {

    const tabs =
        await chrome.tabs.query({
            active: true,
            currentWindow: true
        });


    if (
        !tabs ||
        tabs.length === 0
    ) {

        return null;
    }


    return tabs[0];
}


// ==========================================
// DETECT ACTIVE PLATFORM
// ==========================================

function getCurrentPlatform(tabUrl) {

    if (!window.CodePulsePlatforms) {
        return null;
    }

    return CodePulsePlatforms.detect(tabUrl);
}


// ==========================================
// PLATFORM DETECTOR HELPER
// ==========================================

function getDetectorFunction(platformId) {

    if (platformId === "leetcode") {
        return readCurrentLeetCodeState;
    }

    if (platformId === "codechef") {
        return readCurrentCodeChefState;
    }

    if (platformId === "hackerrank") {
        return readCurrentHackerRankState;
    }

    return null;
}


// ==========================================
// DETECT CURRENT PROBLEM
// ==========================================



// ==========================================
// DETECT CURRENT PROBLEM
// ==========================================

async function detectCurrentProblem() {

    disableAddButton();

    message.textContent =
        "Detecting coding platform...";

    try {

        const tab = await getActiveTab();

        if (!tab || !tab.url) {

            showProblemError("No active tab found.");

            return;
        }

        const platform = getCurrentPlatform(tab.url);

        if (!platform) {

            showProblemError(
                "This is not a supported coding problem page."
            );

            return;
        }

        console.log(
            "CodePulse detected platform:",
            platform
        );

        const detectorFunc =
            getDetectorFunction(platform.id);

        if (!detectorFunc) {

            displayProblem({

                title: platform.name + " detected",

                difficulty: "Pending integration",

                platform: platform.name

            });

            message.textContent =
                platform.name +
                " recognized. Problem tracking is not available yet.";

            return;
        }

        const results =
            await chrome.scripting.executeScript({

                target: {
                    tabId: tab.id
                },

                func: detectorFunc
            });

        if (
            !results ||
            results.length === 0 ||
            !results[0].result
        ) {

            showProblemError(
                `Could not read ${platform.name}.`
            );

            return;
        }

        const result = results[0].result;

        displayProblem(result.problem);

        console.log(
            `CodePulse ${platform.name} state:`,
            result
        );

        const status = normalizePopupVerdict(
            result.status
        );

        switch (status) {

            case "ACCEPTED":

                enableAddButton();

                break;

            case "WRONG_ANSWER":

                disableAddButton();

                message.textContent =
                    "❌ Wrong Answer detected. Submission is tracked separately.";

                break;

            case "TIME_LIMIT_EXCEEDED":

                disableAddButton();

                message.textContent =
                    "⏱️ Time Limit Exceeded. Submission is tracked separately.";

                break;

            case "RUNTIME_ERROR":

                disableAddButton();

                message.textContent =
                    "❌ Runtime Error detected. Submission is tracked separately.";

                break;

            case "COMPILATION_ERROR":

                disableAddButton();

                message.textContent =
                    "❌ Compilation Error detected. Submission is tracked separately.";

                break;

            case "MEMORY_LIMIT_EXCEEDED":

                disableAddButton();

                message.textContent =
                    "❌ Memory Limit Exceeded. Submission is tracked separately.";

                break;

            case "NONE":

                disableAddButton();

                message.textContent =
                    "Waiting for a finalized submission.";

                break;

            default:

                disableAddButton();

                message.textContent =
                    "Submission is not Accepted. Failed attempts are tracked separately.";

                break;
        }

    } catch (error) {

        console.error(
            "Platform detection error:",
            error
        );

        showProblemError(
            "Could not detect the current coding platform."
        );
    }
}


// ==========================================
// NORMALIZE SUBMISSION VERDICT
// ==========================================

function normalizePopupVerdict(status) {

    const value = String(status || "")
        .toUpperCase()
        .replace(/[\s-]+/g, "_");

    const verdicts = {

        ACCEPTED: "ACCEPTED",

        WRONG: "WRONG_ANSWER",

        WRONG_ANSWER: "WRONG_ANSWER",

        WA: "WRONG_ANSWER",

        TIME_LIMIT: "TIME_LIMIT_EXCEEDED",

        TIME_LIMIT_EXCEEDED: "TIME_LIMIT_EXCEEDED",

        TLE: "TIME_LIMIT_EXCEEDED",

        RUNTIME_ERROR: "RUNTIME_ERROR",

        RE: "RUNTIME_ERROR",

        COMPILE_ERROR: "COMPILATION_ERROR",

        COMPILATION_ERROR: "COMPILATION_ERROR",

        CE: "COMPILATION_ERROR",

        MEMORY_LIMIT: "MEMORY_LIMIT_EXCEEDED",

        MEMORY_LIMIT_EXCEEDED: "MEMORY_LIMIT_EXCEEDED",

        MLE: "MEMORY_LIMIT_EXCEEDED",

        NOT_ACCEPTED: "NOT_ACCEPTED",

        NONE: "NONE"
    };

    return verdicts[value] || "NOT_ACCEPTED";
}



// ==========================================
// READ CURRENT LEETCODE STATE
// ==========================================

function readCurrentLeetCodeState() {

    let title = "";

    const heading =
        document.querySelector("h1");


    if (heading) {

        title =
            heading.innerText.trim();
    }


    if (!title) {

        title =
            document.title
                .replace(
                    /\s*-\s*LeetCode.*$/i,
                    ""
                )
                .replace(
                    /^\d+\.\s*/,
                    ""
                )
                .trim();
    }


    if (!title) {

        const path =
            window.location.pathname;

        const match =
            path.match(
                /\/problems\/([^/]+)/
            );


        if (match) {

            title =
                match[1]
                    .split("-")
                    .map(
                        function(word) {

                            return (
                                word
                                    .charAt(0)
                                    .toUpperCase()
                                +
                                word.slice(1)
                            );
                        }
                    )
                    .join(" ");
        }
    }


    let difficulty =
        "Not detected";


    const elements =
        document.querySelectorAll(
            "span, div, a"
        );


    for (
        let i = 0;
        i < elements.length;
        i++
    ) {

        const text =
            elements[i]
                .innerText
                .trim();


        if (text === "Easy") {

            difficulty =
                "Easy";

            break;
        }


        if (text === "Medium") {

            difficulty =
                "Medium";

            break;
        }


        if (text === "Hard") {

            difficulty =
                "Hard";

            break;
        }
    }


    let status =
        "NONE";


    const resultElement =
        document.querySelector(
            '[data-e2e-locator="submission-result"]'
        );


    if (resultElement) {

        const resultText =
            resultElement.innerText
                .trim()
                .toLowerCase();


        console.log(
            "CodePulse submission-result:",
            resultText
        );


        if (
            resultText.includes(
                "accepted"
            )
        ) {

            status =
                "ACCEPTED";

        } else if (
            resultText.includes(
                "wrong answer"
            )
        ) {

            status =
                "WRONG";

        } else if (
            resultText.includes(
                "compile error"
            )
        ) {

            status =
                "COMPILE_ERROR";

        } else if (
            resultText.includes(
                "runtime error"
            )
        ) {

            status =
                "RUNTIME_ERROR";

        } else if (
            resultText.includes(
                "time limit exceeded"
            )
        ) {

            status =
                "TIME_LIMIT";

        } else if (
            resultText.includes(
                "memory limit exceeded"
            )
        ) {

            status =
                "MEMORY_LIMIT";
        }
    }


    return {

        problem: {

            title:
                title,

            difficulty:
                difficulty,

            platform:
                "LeetCode"
        },

        status:
            status
    };
}


// ==========================================
// READ CURRENT GEEKSFORGEEKS STATE
// ==========================================

function readCurrentGfGState() {

    let title = "";

    const headings =
        document.querySelectorAll("h1, h2, h3, h4");

    for (let i = 0; i < headings.length; i++) {

        const text = headings[i].innerText.trim();

        if (
            text &&
            text.length > 1 &&
            text.length < 150 &&
            !/geeksforgeeks/i.test(text)
        ) {

            title = text;

            break;
        }
    }

    if (!title) {

        title =
            document.title
                .replace(/\s*[|\-–—]\s*GeeksforGeeks.*$/i, "")
                .replace(/\s*\|\s*Practice.*$/i, "")
                .trim();
    }

    if (!title) {

        const match =
            window.location.pathname.match(/\/problems?\/([^/]+)/);

        if (match) {

            title =
                match[1]
                    .split("-")
                    .map(function (word) {

                        return (
                            word.charAt(0).toUpperCase() +
                            word.slice(1)
                        );
                    })
                    .join(" ");
        }
    }


    let difficulty = "Not detected";

    const diffMatch =
        document.body.innerText.match(
            /Difficulty\s*[:\-]?\s*(School|Basic|Easy|Medium|Hard)/i
        );

    if (diffMatch) {

        const rawDiff = diffMatch[1].toLowerCase();

        difficulty =
            rawDiff.charAt(0).toUpperCase() +
            rawDiff.slice(1);
    }


    let status = "NONE";

    const bodyText = document.body.innerText;

    const hasAccepted =
        /problem solved successfully/i.test(bodyText) ||
        /\bcorrect\s*\/\s*total\s*[:\n\s]*1\s*\/\s*1\b/i.test(bodyText);

    const hasFailure =
        /wrong answer/i.test(bodyText) ||
        /compilation error/i.test(bodyText) ||
        /compile error/i.test(bodyText) ||
        /runtime error/i.test(bodyText) ||
        /segmentation fault/i.test(bodyText) ||
        /time limit exceeded/i.test(bodyText) ||
        /memory limit exceeded/i.test(bodyText);

    if (hasAccepted) {

        status = "ACCEPTED";

    } else if (hasFailure) {

        status = "NOT_ACCEPTED";
    }


    return {

        problem: {

            title: title,

            difficulty: difficulty,

            platform: "GeeksforGeeks"
        },

        status: status
    };
}


// ==========================================
// READ CURRENT CODECHEF STATE
// ==========================================

function readCurrentCodeChefState() {

    let title = "";
    const headings = document.querySelectorAll("h1, h2");

    for (let i = 0; i < headings.length; i++) {
        const text = (headings[i].innerText || "").trim();
        if (text && text.length > 1 && text.length < 150) {
            title = text;
            break;
        }
    }

    const match = window.location.pathname.match(/\/problems\/([^/]+)/i);
    if (!title && match) {
        title = match[1].split(/[-_]+/).map(function (word) {
            return word.charAt(0).toUpperCase() + word.slice(1);
        }).join(" ");
    }

    if (!title) {
        title = document.title.replace(/\s*[|\-–—]\s*CodeChef.*$/i, "").trim();
    }

    let difficulty = "Not detected";
    const bodyText = document.body ? document.body.innerText : "";
    const difficultyMatch = bodyText.match(/\b(Easy|Medium|Hard)\b/i);
    if (difficultyMatch) {
        difficulty = difficultyMatch[1].charAt(0).toUpperCase() +
            difficultyMatch[1].slice(1).toLowerCase();
    }

    let resultText = "";
    const resultSelectors = [
        "#result", ".verdict", ".status", "[class*='verdict']",
        "[class*='status']", "[role='status']"
    ];

    for (let i = 0; i < resultSelectors.length && !resultText; i++) {
        const elements = document.querySelectorAll(resultSelectors[i]);
        for (let j = 0; j < elements.length; j++) {
            const text = (elements[j].innerText || "").trim();
            if (text && text.length < 300) {
                resultText = text;
                break;
            }
        }
    }

    let status = "NONE";
    if (/\b(accepted|all test cases passed)\b/i.test(resultText) || /^AC$/i.test(resultText)) {
        status = "ACCEPTED";
    } else if (/\b(wrong answer|time limit exceeded|runtime error|compilation error|memory limit exceeded)\b/i.test(resultText) ||
               /^(WA|TLE|RE|CE|MLE)$/i.test(resultText)) {
        status = "NOT_ACCEPTED";
    }

    return {
        problem: {
            title: title || "CodeChef Problem",
            difficulty: difficulty,
            platform: "CodeChef"
        },
        status: status
    };
}


// ==========================================
// READ CURRENT HACKERRANK STATE
// ==========================================

function readCurrentHackerRankState() {

    let title = "";

    const headings =
        document.querySelectorAll("h1, h2");

    for (let i = 0; i < headings.length; i++) {

        const text = headings[i].innerText.trim();

        if (
            text &&
            text.length > 1 &&
            text.length < 150 &&
            !/hackerrank/i.test(text)
        ) {

            title = text;

            break;
        }
    }

    if (!title) {

        title =
            document.title
                .replace(/\s*[|\-–—]\s*HackerRank.*$/i, "")
                .trim();
    }

    if (!title) {

        const match =
            window.location.pathname.match(/\/challenges\/([^/]+)/);

        if (match) {

            title =
                match[1]
                    .split("-")
                    .map(function (word) {

                        return (
                            word.charAt(0).toUpperCase() +
                            word.slice(1)
                        );
                    })
                    .join(" ");
        }
    }


    let difficulty = "Not detected";

    const bodyText = document.body.innerText;

    const diffMatch =
        bodyText.match(/Difficulty\s*[:\-]?\s*(Easy|Medium|Hard|Expert)/i);

    if (diffMatch) {

        const rawDiff = diffMatch[1].toLowerCase();

        difficulty =
            rawDiff.charAt(0).toUpperCase() +
            rawDiff.slice(1);
    }


    let status = "NONE";

    const hasAccepted =
        /\b(congratulations|you have solved this challenge|submission accepted)\b/i.test(bodyText);

    const hasFailure =
        /\b(wrong answer|termined due to timeout|time limit exceeded|runtime error|compilation error|compile error)\b/i.test(bodyText);

    if (hasAccepted) {

        status = "ACCEPTED";

    } else if (hasFailure) {

        status = "NOT_ACCEPTED";
    }


    return {

        problem: {

            title: title,

            difficulty: difficulty,

            platform: "HackerRank"
        },

        status: status
    };
}


// ==========================================
// DISPLAY PROBLEM
// ==========================================

function displayProblem(problem) {

    problemContainer.innerHTML = "";

    const card = document.createElement("div");

    card.className = "problem-card";

    const title = document.createElement("h2");

    title.textContent = problem.title;

    const difficulty = document.createElement("p");

    difficulty.className = "difficulty-badge";

    difficulty.textContent =
        `Difficulty: ${problem.difficulty}`;

    const platform = document.createElement("p");

    platform.textContent =
        `Platform: ${problem.platform || "Unknown"}`;

    card.appendChild(title);

    card.appendChild(difficulty);

    card.appendChild(platform);

    problemContainer.appendChild(card);
}


// ==========================================
// ENABLE
// ==========================================

function enableAddButton() {

    addProblemButton.disabled =
        false;

    addProblemButton.textContent =
        "+ Add Problem";


    message.textContent =
        "✅ Current submission is Accepted. You can add this problem.";
}


// ==========================================

// ==========================================
// DISABLE ADD BUTTON
// ==========================================

function disableAddButton() {

    addProblemButton.disabled = true;

    addProblemButton.textContent =
        "+ Add Problem";
}



// ==========================================
// ERROR
// ==========================================

function showProblemError(text) {

    problemContainer.innerHTML =
        "";


    const p =
        document.createElement(
            "p"
        );

    p.className =
        "loading";

    p.textContent =
        text;


    problemContainer.appendChild(p);


    disableAddButton();
}


// ==========================================
// ADD PROBLEM
// ==========================================

async function addProblem() {

    addProblemButton.disabled =
        true;

    addProblemButton.textContent =
        "Checking...";


    try {

        const tab =
            await getActiveTab();


        if (!tab) {

            message.textContent =
                "No active tab.";

            return;
        }


        const platform = getCurrentPlatform(tab.url);

        const detectorFunc = platform
            ? getDetectorFunction(platform.id)
            : null;

        if (!platform || !detectorFunc) {

            message.textContent =
                "Problem tracking is not yet available for this platform.";

            return;
        }


        const results =
            await chrome.scripting.executeScript({

                target: {
                    tabId: tab.id
                },

                func: detectorFunc
            });


        if (
            !results ||
            !results[0] ||
            !results[0].result
        ) {

            message.textContent =
                `Could not verify ${platform.name} result.`;

            return;
        }


        const currentState =
            results[0].result;


        // ==================================
        // FINAL GATE
        // ==================================

        if (
            currentState.status !==
            "ACCEPTED"
        ) {

            message.textContent =
                "❌ This submission is not Accepted. Problem was NOT added.";

            return;
        }


        // ==================================
        // GET JWT
        // ==================================

        const auth =
            await chrome.storage.local.get([
                "codepulseToken",
                "codepulseEmail"
            ]);


        if (!auth.codepulseToken) {

            message.textContent =
                "Please connect to CodePulse.";

            return;
        }


        // ==================================
        // BUILD REQUEST
        // ==================================

        const problemData = {

            title:
                currentState.problem.title,

            difficulty:
                currentState.problem.difficulty,

            topic:
                "Unknown",

            platform:
                platform.name,

            solvedDate:
                new Date()
                    .toISOString()
                    .split("T")[0]
        };


        addProblemButton.textContent =
            "Adding...";


        // ==================================
        // SEND TO SPRING BOOT
        // ==================================

        const response =
            await fetch(
                `${API_URL}/api/v1/problems`,
                {
                    method:
                        "POST",

                    headers: {

                        "Content-Type":
                            "application/json",

                        "Authorization":
                            `Bearer ${auth.codepulseToken}`
                    },

                    body:
                        JSON.stringify(
                            problemData
                        )
                }
            );


        let data = {};


        try {

            data =
                await response.json();

        } catch (error) {

            console.log(
                "No JSON response."
            );
        }


        // ==================================
        // DUPLICATE
        // ==================================

        const isDuplicate =
            response.status === 409 ||
            (
                response.status === 400 &&
                typeof data.message === "string" &&
                /already added/i.test(data.message)
            );

        if (isDuplicate) {

            message.textContent =
                "⚠️ This problem is already added.";

            return;
        }


        // ==================================
        // UNAUTHORIZED
        // ==================================

        if (
            response.status ===
            401
        ) {

            message.textContent =
                "❌ Session expired. Please connect again.";

            return;
        }


        // ==================================
        // OTHER ERROR
        // ==================================

        if (!response.ok) {

            console.error(
                "Backend error:",
                data
            );

            message.textContent =
                "❌ Failed to add problem.";

            return;
        }


        // ==================================
        // SUCCESS
        // ==================================

        message.textContent =
            "✅ Problem added successfully!";


    } catch (error) {

        console.error(
            "Add problem error:",
            error
        );


        message.textContent =
            "❌ Could not connect to CodePulse.";

    } finally {

        addProblemButton.disabled =
            true;

        addProblemButton.textContent =
            "+ Add Problem";
    }
}


// ==========================================
// ADD BUTTON
// ==========================================

addProblemButton.addEventListener(
    "click",
    addProblem
);


// ==========================================
// DISCONNECT
// ==========================================

disconnectButton.addEventListener(
    "click",
    async function() {

        await chrome.storage.local.remove([
            "codepulseToken",
            "codepulseEmail",
            "codepulseSubmissionReady",
            "codepulseAcceptedProblem"
        ]);


        emailInput.value =
            "";

        passwordInput.value =
            "";

        passwordInput.type =
            "password";

        togglePassword.textContent =
            "Show";


        showAuth();

        emailInput.focus();
    }
);


// ==========================================
// INITIALIZE
// ==========================================

async function initialize() {

    emailInput.disabled =
        false;

    passwordInput.disabled =
        false;


    const data =
        await chrome.storage.local.get([
            "codepulseToken",
            "codepulseEmail"
        ]);


    if (
        data.codepulseToken &&
        data.codepulseEmail
    ) {

        showConnected(
            data.codepulseEmail
        );

        // Retry any submissions captured while the backend or network was unavailable.
        chrome.runtime.sendMessage({ type: "FLUSH_PENDING_SUBMISSIONS" });

    } else {

        showAuth();

        setTimeout(
            function() {

                emailInput.focus();

            },
            100
        );
    }
}


initialize();