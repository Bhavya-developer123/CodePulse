
(() => {
    if (window.__CODEPULSE_HOOK_INSTALLED__) return;

    window.__CODEPULSE_HOOK_INSTALLED__ = true;

    const MARKER = "CODEPULSE_LEETCODE";

    function getProblemSlug() {
        const match = location.pathname.match(
            /\/problems\/([^/]+)/
        );

        return match ? match[1] : null;
    }

    function getProblemTitle() {
        const selectors = [
            '[data-cy="question-title"]',
            '[data-testid="question-title"]',
            'div[class*="title"]'
        ];

        for (const selector of selectors) {
            const element = document.querySelector(selector);

            if (element?.innerText?.trim()) {
                return element.innerText.trim();
            }
        }

        return getProblemSlug() || "Unknown Problem";
    }

    function findValue(object, keys) {
        if (!object || typeof object !== "object") {
            return null;
        }

        for (const key of keys) {
            if (object[key] != null) {
                return object[key];
            }
        }

        for (const value of Object.values(object)) {
            const found = findValue(value, keys);

            if (found != null) return found;
        }

        return null;
    }

    function sendSubmission(id, body) {
        if (!id) return;

        window.postMessage({
            source: MARKER,
            type: "NEW_SUBMISSION",
            data: {
                submissionId: String(id),
                problemSlug: getProblemSlug(),
                problemTitle: getProblemTitle(),
                language: findValue(body, [
                    "lang",
                    "language",
                    "langSlug"
                ]) || null
            }
        }, location.origin);
    }

    function inspectRequest(url, body, response) {
        if (!url.includes("/graphql")) return;

        let requestData = {};

        try {
            requestData = typeof body === "string"
                ? JSON.parse(body)
                : body || {};
        } catch {
            return;
        }

        const operationName =
            requestData.operationName || "";

        if (!/submit/i.test(operationName)) return;

        try {
            const id = findValue(response, [
                "submissionId",
                "submission_id"
            ]);

            if (id) {
                sendSubmission(id, requestData);
            }
        } catch (error) {
            console.error("CodePulse detection error:", error);
        }
    }

    const originalFetch = window.fetch;

    window.fetch = async function (...args) {

        const response = await originalFetch.apply(this, args);

        try {
            const request = args[0];
            const url = typeof request === "string"
                ? request
                : request.url;

            const body = args[1]?.body;

            if (url.includes("/graphql")) {
                response.clone().json().then(data => {
                    inspectRequest(url, body, data);
                }).catch(() => {});
            }
        } catch (error) {
            console.debug("CodePulse fetch inspection:", error);
        }

        return response;
    };

    window.addEventListener("message", async event => {

        if (event.source !== window) return;
        if (event.origin !== location.origin) return;

        const message = event.data;

        if (
            !message ||
            message.source !== MARKER ||
            message.type !== "CHECK_SUBMISSION"
        ) return;

        try {
            const response = await originalFetch.call(
                window,
                "/submissions/detail/" +
                encodeURIComponent(message.submissionId) +
                "/check/",
                {
                    method: "GET",
                    credentials: "include"
                }
            );

            const result = await response.json();

            window.postMessage({
                source: MARKER,
                type: "SUBMISSION_RESULT",
                requestId: message.requestId,
                submissionId: message.submissionId,
                result: result
            }, location.origin);

        } catch (error) {

            window.postMessage({
                source: MARKER,
                type: "SUBMISSION_RESULT",
                requestId: message.requestId,
                submissionId: message.submissionId,
                error: error.message
            }, location.origin);
        }
    });

})();
