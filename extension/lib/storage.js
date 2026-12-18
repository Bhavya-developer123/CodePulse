
const CP_STORAGE = {
    TOKEN: "codepulse_token",
    USER: "codepulse_user",
    QUEUE: "codepulse_submission_queue",
    SEEN: "codepulse_seen_submissions",
    ATTEMPTS: "codepulse_attempt_counts"
};

function cpGet(key) {
    return new Promise(resolve => {
        chrome.storage.local.get([key], result => {
            resolve(result[key] ?? null);
        });
    });
}

function cpSet(key, value) {
    return new Promise(resolve => {
        chrome.storage.local.set({ [key]: value }, resolve);
    });
}

async function cpGetToken() {
    return await cpGet(CP_STORAGE.TOKEN);
}

async function cpSaveToken(token, user) {
    await cpSet(CP_STORAGE.TOKEN, token);
    await cpSet(CP_STORAGE.USER, user || {});
}

async function cpLogout() {
    await chrome.storage.local.remove([
        CP_STORAGE.TOKEN,
        CP_STORAGE.USER
    ]);
}

async function cpGetQueue() {
    return (await cpGet(CP_STORAGE.QUEUE)) || [];
}

async function cpSaveQueue(queue) {
    await cpSet(CP_STORAGE.QUEUE, queue);
}

async function cpGetSeen() {
    return (await cpGet(CP_STORAGE.SEEN)) || {};
}

async function cpSaveSeen(seen) {
    await cpSet(CP_STORAGE.SEEN, seen);
}

async function cpNextAttempt(slug) {
    const attempts =
        (await cpGet(CP_STORAGE.ATTEMPTS)) || {};

    attempts[slug] = (attempts[slug] || 0) + 1;

    await cpSet(CP_STORAGE.ATTEMPTS, attempts);

    return attempts[slug];
}
