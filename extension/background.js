
importScripts(
    "lib/storage.js",
    "lib/api.js",
    "lib/submission.js"
);

// ==========================================
// QUEUE PROCESSING
// ==========================================

function cpGetSubmissionKey(item) {

    if (
        item.externalSubmissionId &&
        String(item.externalSubmissionId).trim() !== ""
    ) {
        return String(item.externalSubmissionId).trim();
    }

    return item.captureEventId || null;
}


async function cpProcessQueue() {

    const token = await cpGetToken();

    if (!token) {
        console.warn(
            "CodePulse: no JWT token. Submissions remain queued."
        );
        return;
    }

    const queue = await cpGetQueue();
    const remaining = [];

    for (let i = 0; i < queue.length; i++) {

        const item = queue[i];

        try {

            // A normal success OR an already-existing database row
            // means this queue item must be removed from pending.
            const syncResult = await cpSendSubmission(item);

            const seen = await cpGetSeen() || {};
            const key = cpGetSubmissionKey(item);

            if (key) {
                seen[key] = true;
                await cpSaveSeen(seen);
            }

            if (syncResult && syncResult.duplicate) {
                console.log(
                    "CodePulse: duplicate already exists; removed from retry queue.",
                    {
                        externalSubmissionId: item.externalSubmissionId,
                        captureEventId: item.captureEventId,
                        verdict: item.verdict
                    }
                );
            } else {
                console.log(
                    "CodePulse: submission synchronized.",
                    {
                        externalSubmissionId: item.externalSubmissionId,
                        captureEventId: item.captureEventId,
                        verdict: item.verdict
                    }
                );
            }

        } catch (error) {

            console.error(
                "CodePulse synchronization failed:",
                error
            );

            remaining.push(item);
        }
    }

    await cpSaveQueue(remaining);

    console.log(
        "CodePulse queue processing completed.",
        {
            processed: queue.length - remaining.length,
            pending: remaining.length
        }
    );
}


// ==========================================
// HANDLE FINALIZED SUBMISSION
// ==========================================

async function cpHandleFinalSubmission(data) {

    if (!data || typeof data !== "object") {
        throw new Error(
            "Invalid submission payload."
        );
    }

    // Content.js uses externalSubmissionId.
    // The original submission builder expects submissionId.
    const externalSubmissionId =
        data.externalSubmissionId != null &&
        String(data.externalSubmissionId).trim() !== ""
            ? String(data.externalSubmissionId).trim()
            : (
                data.submissionId != null &&
                String(data.submissionId).trim() !== ""
                    ? String(data.submissionId).trim()
                    : null
            );

    const captureEventId =
        data.captureEventId || crypto.randomUUID();

    const seen = await cpGetSeen() || {};

    const queue = await cpGetQueue();

    // External submission ID is the strongest duplicate key.
    if (
        externalSubmissionId &&
        seen[externalSubmissionId]
    ) {
        return {
            success: true,
            duplicate: true,
            reason: "External submission already synchronized."
        };
    }

    // Prevent duplicate capture events.
    if (seen[captureEventId]) {
        return {
            success: true,
            duplicate: true,
            reason: "Capture event already synchronized."
        };
    }

    // Check existing pending submissions.
    for (let i = 0; i < queue.length; i++) {

        const item = queue[i];

        if (
            externalSubmissionId &&
            item.externalSubmissionId === externalSubmissionId
        ) {
            return {
                success: true,
                duplicate: true,
                queued: true
            };
        }

        if (
            item.captureEventId === captureEventId
        ) {
            return {
                success: true,
                duplicate: true,
                queued: true
            };
        }
    }

    const verdict = cpNormalizeVerdict(
        data.verdict || data.rawVerdict
    );

    // Map the current content.js payload to the
    // existing submission builder's expected structure.
    const builderInput = {
        ...data,

        submissionId: externalSubmissionId,

        externalSubmissionId: externalSubmissionId,

        captureEventId: captureEventId,

        verdict: verdict
    };

    const submission = await cpBuildSubmission(
        builderInput
    );

    // Preserve the original content-script event ID.
    submission.captureEventId = captureEventId;

    // Preserve the actual LeetCode submission ID.
    submission.externalSubmissionId =
        externalSubmissionId;

    submission.verdict = verdict;

    // Add to the existing queue.
    queue.push(submission);

    await cpSaveQueue(queue);

    console.log(
        "CodePulse: submission added to pending queue.",
        {
            externalSubmissionId: submission.externalSubmissionId,
            captureEventId: submission.captureEventId,
            verdict: submission.verdict,
            queueLength: queue.length
        }
    );

    // Attempt immediate synchronization.
    await cpProcessQueue();

    const updatedQueue = await cpGetQueue();

    return {
        success: true,
        captured: true,
        queued: updatedQueue.some(
            item =>
                item.captureEventId === captureEventId
        ),
        externalSubmissionId: externalSubmissionId,
        captureEventId: captureEventId
    };
}


// ==========================================
// MESSAGE HANDLER
// ==========================================

chrome.runtime.onMessage.addListener(
    (message, sender, sendResponse) => {

        (async () => {

            try {

                if (!message || !message.type) {
                    throw new Error(
                        "Invalid background message."
                    );
                }

                // LOGIN
                if (message.type === "LOGIN") {

                    const result = await cpLogin(
                        message.email,
                        message.password
                    );

                    sendResponse({
                        success: true,
                        data: result
                    });

                    // Retry previously queued submissions.
                    await cpProcessQueue();

                    return;
                }

                // LOGOUT
                if (message.type === "LOGOUT") {

                    await cpLogout();

                    sendResponse({
                        success: true
                    });

                    return;
                }

                // STATUS
                if (message.type === "GET_STATUS") {

                    const token = await cpGetToken();

                    const queue = await cpGetQueue();

                    sendResponse({
                        loggedIn: !!token,
                        queued: queue.length
                    });

                    return;
                }

                // SUBMISSION STARTED
                // Supports the existing content.js message.
                if (
                    message.type === "SUBMISSION_STARTED" ||
                    message.type === "NEW_SUBMISSION"
                ) {

                    console.log(
                        "CodePulse: submission attempt started.",
                        {
                            captureEventId:
                                message.captureEventId ||
                                message.data?.captureEventId,

                            problem:
                                message.problem ||
                                message.data?.problem,

                            submissionId:
                                message.submissionId ||
                                message.data?.submissionId
                        }
                    );

                    sendResponse({
                        success: true,
                        received: true
                    });

                    return;
                }

                // FINALIZED SUBMISSION
                // Supports both existing message contracts.
                if (
                    message.type === "SUBMISSION_FINALIZED" ||
                    message.type === "FINAL_SUBMISSION"
                ) {

                    const submissionData =
                        message.submission ||
                        message.data;

                    if (
                        !submissionData ||
                        typeof submissionData !== "object"
                    ) {
                        throw new Error(
                            "Finalized submission data is missing."
                        );
                    }

                    // Keep the outer capture event ID if supplied.
                    const normalizedData = {
                        ...submissionData,

                        captureEventId:
                            submissionData.captureEventId ||
                            message.captureEventId
                    };

                    const result =
                        await cpHandleFinalSubmission(
                            normalizedData
                        );

                    sendResponse(result);

                    return;
                }

                // MANUAL QUEUE RETRY
                if (
                    message.type === "FLUSH_PENDING_SUBMISSIONS"
                ) {

                    await cpProcessQueue();

                    const queue = await cpGetQueue();

                    sendResponse({
                        success: true,
                        queued: queue.length
                    });

                    return;
                }

                sendResponse({
                    success: false,
                    message: "Unknown request: " + message.type
                });

            } catch (error) {

                console.error(
                    "CodePulse background error:",
                    error
                );

                sendResponse({
                    success: false,
                    message: error.message
                });
            }

        })();

        return true;
    }
);


// ==========================================
// AUTOMATIC RETRY
// ==========================================

chrome.alarms.create(
    "codepulse-retry",
    {
        periodInMinutes: 1
    }
);

chrome.alarms.onAlarm.addListener(
    alarm => {

        if (alarm.name === "codepulse-retry") {

            cpProcessQueue().catch(error => {

                console.error(
                    "CodePulse automatic retry failed:",
                    error
                );

            });
        }
    }
);
