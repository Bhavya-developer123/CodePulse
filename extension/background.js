const CODEPULSE_API_URL = "http://localhost:8080";
const PENDING_QUEUE_KEY = "codepulsePendingSubmissions";
const MAX_PENDING_SUBMISSIONS = 300;

let isFlushingSubmissions = false;

console.log("CodePulse background service worker started.");

async function getPendingQueue() {
    const data = await chrome.storage.local.get([PENDING_QUEUE_KEY]);
    return Array.isArray(data[PENDING_QUEUE_KEY]) ? data[PENDING_QUEUE_KEY] : [];
}

async function savePendingQueue(queue) {
    await chrome.storage.local.set({
        [PENDING_QUEUE_KEY]: queue.slice(-MAX_PENDING_SUBMISSIONS)
    });
}

async function enqueueSubmission(submission) {
    if (!submission || !submission.captureEventId) {
        console.warn("CodePulse: finalized submission has no captureEventId; event was not queued.");
        return;
    }

    const queue = await getPendingQueue();
    const alreadyQueued = queue.some(function (item) {
        return item && item.captureEventId === submission.captureEventId;
    });

    if (!alreadyQueued) {
        queue.push({
            captureEventId: submission.captureEventId,
            payload: submission,
            retryCount: 0,
            createdAt: new Date().toISOString()
        });
        await savePendingQueue(queue);
    }

    await flushPendingSubmissions();
}

async function flushPendingSubmissions() {
    if (isFlushingSubmissions) {
        return;
    }

    isFlushingSubmissions = true;

    try {
        const auth = await chrome.storage.local.get(["codepulseToken"]);
        if (!auth.codepulseToken) {
            return;
        }

        let queue = await getPendingQueue();
        if (queue.length === 0) {
            return;
        }

        const remaining = [];

        for (let i = 0; i < queue.length; i++) {
            const item = queue[i];

            try {
                const response = await fetch(
                    `${CODEPULSE_API_URL}/api/v1/submissions`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": `Bearer ${auth.codepulseToken}`
                        },
                        body: JSON.stringify(item.payload)
                    }
                );

                if (response.ok || response.status === 409) {
                    console.log("CodePulse: submission delivered or already stored.", item.captureEventId);
                    continue;
                }

                // Authentication must be renewed; keep this and later events queued.
                if (response.status === 401 || response.status === 403) {
                    item.retryCount = (item.retryCount || 0) + 1;
                    item.lastError = `HTTP ${response.status}`;
                    remaining.push(item);
                    for (let j = i + 1; j < queue.length; j++) {
                        remaining.push(queue[j]);
                    }
                    break;
                }

                // Validation and other permanent client errors should not retry forever.
                if (response.status >= 400 && response.status < 500 &&
    response.status !== 408 && response.status !== 429) {

    const errorBody = await response.text();

    console.error(
        "CodePulse: submission rejected by backend.",
        "Status:", response.status,
        "Event ID:", item.captureEventId,
        "Response:", errorBody
    );

    continue;
}

                item.retryCount = (item.retryCount || 0) + 1;
                item.lastError = `HTTP ${response.status}`;
                remaining.push(item);
                for (let j = i + 1; j < queue.length; j++) {
                    remaining.push(queue[j]);
                }
                break;
            } catch (error) {
                item.retryCount = (item.retryCount || 0) + 1;
                item.lastError = String(error && error.message ? error.message : error);
                remaining.push(item);
                for (let j = i + 1; j < queue.length; j++) {
                    remaining.push(queue[j]);
                }
                break;
            }
        }

        await savePendingQueue(remaining);
    } finally {
        isFlushingSubmissions = false;
    }
}

function createRetryAlarm() {
    if (chrome.alarms) {
        chrome.alarms.create("codepulseSubmissionRetry", {
            periodInMinutes: 1
        });
    }
}

chrome.runtime.onInstalled.addListener(createRetryAlarm);
chrome.runtime.onStartup.addListener(function () {
    createRetryAlarm();
    flushPendingSubmissions();
});

if (chrome.alarms) {
    chrome.alarms.onAlarm.addListener(function (alarm) {
        if (alarm.name === "codepulseSubmissionRetry") {
            flushPendingSubmissions();
        }
    });
}

// A newly saved/replaced JWT allows queued submissions to resume.
chrome.storage.onChanged.addListener(function (changes, areaName) {
    if (areaName === "local" && changes.codepulseToken &&
        changes.codepulseToken.newValue) {
        flushPendingSubmissions();
    }
});

chrome.runtime.onMessage.addListener(function (message, sender, sendResponse) {
    (async function () {
        if (message.type === "SUBMISSION_STARTED") {
            await chrome.storage.local.set({
                codepulseSubmissionReady: false,
                codepulseAcceptedProblem: null,
                codepulseLatestSubmissionStatus: "SUBMITTING"
            });
            sendResponse({ success: true });
            return;
        }

        if (message.type === "ACCEPTED_SUBMISSION") {
            await chrome.storage.local.set({
                codepulseSubmissionReady: true,
                codepulseAcceptedProblem: message.problem || null,
                codepulseLatestSubmissionStatus: "ACCEPTED"
            });
            sendResponse({ success: true });
            return;
        }

        if (message.type === "SUBMISSION_NOT_ACCEPTED") {
            await chrome.storage.local.set({
                codepulseSubmissionReady: false,
                codepulseAcceptedProblem: null,
                codepulseLatestSubmissionStatus: "NOT_ACCEPTED"
            });
            sendResponse({ success: true });
            return;
        }

        if (message.type === "SUBMISSION_FINALIZED") {
            const submission = message.submission;
            if (!submission) {
                sendResponse({ success: false, message: "Missing submission payload" });
                return;
            }

            if (submission.verdict === "ACCEPTED") {
                await chrome.storage.local.set({
                    codepulseSubmissionReady: true,
                    codepulseAcceptedProblem: {
                        title: submission.problemTitle,
                        difficulty: submission.difficulty || "Not detected",
                        platform: submission.platform
                    },
                    codepulseLatestSubmissionStatus: "ACCEPTED"
                });
            } else {
                await chrome.storage.local.set({
                    codepulseSubmissionReady: false,
                    codepulseAcceptedProblem: null,
                    codepulseLatestSubmissionStatus: submission.verdict
                });
            }

            await enqueueSubmission(submission);
            const queue = await getPendingQueue();
            sendResponse({
                success: true,
                queued: queue.some(function (item) {
                    return item.captureEventId === submission.captureEventId;
                })
            });
            return;
        }

        if (message.type === "FLUSH_PENDING_SUBMISSIONS") {
            await flushPendingSubmissions();
            sendResponse({ success: true, pending: (await getPendingQueue()).length });
            return;
        }

        sendResponse({ success: false, message: "Unknown message type" });
    })().catch(function (error) {
        console.error("CodePulse background message error:", error);
        sendResponse({ success: false, message: String(error) });
    });

    return true;
});
