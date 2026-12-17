
(() => {
    "use strict";

    console.log("CodePulse: submission tracking monitor loaded.");

    const POLL_INTERVAL_MS = 500;
    const MIN_RESULT_WAIT_MS = 2000;
    const RESULT_STABLE_MS = 1200;
    const MAX_WAIT_MS = 90000;

    let activeAttempt = null;
    let pollTimer = null;
    let observer = null;
    let lastStartTime = 0;

    // ==================================================
    // 1. PLATFORM DETECTION
    // ==================================================

    function isDomain(host, domain) {
        return host === domain || host.endsWith("." + domain);
    }

    function getPlatform() {
        const host = location.hostname;
        const path = location.pathname;

        if (
            isDomain(host, "leetcode.com") &&
            /^\/problems\/[^/]+/i.test(path)
        ) {
            return { id: "LEETCODE", name: "LeetCode" };
        }

        if (
            isDomain(host, "codechef.com") &&
            (
                /^\/problems\/[^/]+/i.test(path) ||
                /^\/[^/]+\/problems\/[^/]+/i.test(path)
            )
        ) {
            return { id: "CODECHEF", name: "CodeChef" };
        }

        if (
            isDomain(host, "hackerrank.com") &&
            /^\/(?:contests\/[^/]+\/)?challenges\/[^/]+/i.test(path)
        ) {
            return { id: "HACKERRANK", name: "HackerRank" };
        }

        return null;
    }

    // ==================================================
    // 2. VISIBILITY
    // ==================================================

    function isVisible(element) {
        if (!element || !element.isConnected) {
            return false;
        }

        const style = getComputedStyle(element);
        const rect = element.getBoundingClientRect();

        return (
            style.display !== "none" &&
            style.visibility !== "hidden" &&
            rect.width > 0 &&
            rect.height > 0
        );
    }

    // ==================================================
    // 3. VERDICT EXTRACTION
    // ==================================================

    function extractVerdictLine(rawText) {
        if (!rawText) return "";

        const lines = rawText
            .split(/\n/)
            .map(line => line.replace(/\s+/g, " ").trim())
            .filter(Boolean);

        return lines.length > 0 ? lines[0] : "";
    }

    function normalizeVerdict(rawText) {
        const text = extractVerdictLine(rawText)
            .replace(/[_-]+/g, " ")
            .replace(/\s+/g, " ")
            .trim()
            .toLowerCase();

        if (
            /^partially accepted\b/.test(text) ||
            /^partial acceptance\b/.test(text)
        ) {
            return "PARTIALLY_ACCEPTED";
        }

        if (
            /^wrong answer\b/.test(text) ||
            /^wa$/.test(text)
        ) {
            return "WRONG_ANSWER";
        }

        if (
            /^time limit exceeded\b/.test(text) ||
            /^time limit\b/.test(text) ||
            /^terminated due to timeout\b/.test(text) ||
            /^tle$/.test(text)
        ) {
            return "TIME_LIMIT_EXCEEDED";
        }

        if (
            /^memory limit exceeded\b/.test(text) ||
            /^mle$/.test(text)
        ) {
            return "MEMORY_LIMIT_EXCEEDED";
        }

        if (
            /^output limit exceeded\b/.test(text) ||
            /^ole$/.test(text)
        ) {
            return "OUTPUT_LIMIT_EXCEEDED";
        }

        if (
            /^compilation error\b/.test(text) ||
            /^compile error\b/.test(text) ||
            /^ce$/.test(text)
        ) {
            return "COMPILATION_ERROR";
        }

        if (
            /^runtime error\b/.test(text) ||
            /^runtime exception\b/.test(text) ||
            /^segmentation fault\b/.test(text) ||
            /^sigsegv\b/.test(text) ||
            /^non.zero exit code\b/.test(text) ||
            /^nzec$/.test(text) ||
            /^re$/.test(text)
        ) {
            return "RUNTIME_ERROR";
        }

        if (
            /^internal error\b/.test(text) ||
            /^output format error\b/.test(text)
        ) {
            return "OTHER";
        }

        if (
            /^accepted\b/.test(text) ||
            /^all test cases passed\b/.test(text) ||
            /^submission accepted\b/.test(text) ||
            /^ac$/.test(text)
        ) {
            return "ACCEPTED";
        }

        return null;
    }

    // ==================================================
    // 4. RESULT SELECTORS
    // ==================================================

    function getResultSelectors(platform) {
        if (platform.id === "LEETCODE") {
            return [
                // Actual heading observed in LeetCode DevTools.
                'h3[class*="text-xl"][class*="font-semibold"]',

                // Previous selectors retained as fallbacks.
                '[data-e2e-locator="submission-result"]',
                '[data-e2e-locator*="submission-result"]',
                '[class*="submission-result"]',
                '[class*="submissionResult"]',
                '[data-cy*="submission-result"]'
            ];
        }

        if (platform.id === "CODECHEF") {
            return [
                "#result",
                ".verdict",
                ".submission-status",
                "[class*='verdict']",
                "[class*='submission-status']"
            ];
        }

        return [
            ".challenge-submit-status",
            "[class*='submission-status']",
            "[class*='submission-result']",
            "[data-testid*='submission']"
        ];
    }

    function getResultCandidates(platform) {
        const selectors = getResultSelectors(platform);
        const candidates = [];
        const seen = new Set();

        for (let i = 0; i < selectors.length; i++) {
            let elements;

            try {
                elements = document.querySelectorAll(selectors[i]);
            } catch (error) {
                continue;
            }

            for (let j = 0; j < elements.length; j++) {
                const element = elements[j];

                if (!isVisible(element) || seen.has(element)) {
                    continue;
                }

                const rawText = (
                    element.innerText ||
                    element.textContent ||
                    ""
                ).trim();

                const verdictText = extractVerdictLine(rawText);
                const verdict = normalizeVerdict(verdictText);

                if (!verdict) continue;

                seen.add(element);

                candidates.push({
                    element: element,
                    rawText: rawText,
                    verdictText: verdictText,
                    verdict: verdict
                });
            }
        }

        // Do not search the entire document for verdict words.
        // Historical submission tables must not become candidates.

        candidates.sort((a, b) => {
            return a.rawText.length - b.rawText.length;
        });

        return candidates;
    }

    // ==================================================
    // 5. PROBLEM INFORMATION
    // ==================================================

    function getProblemSlug() {
        const match = location.pathname.match(
            /\/(?:problems|challenges)\/([^/]+)/i
        );

        return match
            ? decodeURIComponent(match[1])
            : null;
    }

    function slugToTitle(slug) {
        if (!slug) return "Coding Problem";

        return slug
            .replace(/[-_]+/g, " ")
            .replace(/\b\w/g, letter => letter.toUpperCase());
    }

    function getProblemDetails(platform) {
        let title = "";

        const headings = document.querySelectorAll(
            "h1, [data-cy='question-title'], [data-testid*='challenge-title']"
        );

        for (let i = 0; i < headings.length; i++) {
            const value = (
                headings[i].innerText ||
                headings[i].textContent ||
                ""
            ).trim();

            if (value && value.length < 180) {
                title = value.replace(/^\d+\.\s*/, "");
                break;
            }
        }

        if (!title) {
            title = document.title
                .replace(
                    /\s*[|–—-]\s*(leetcode|codechef|hackerrank).*$/i,
                    ""
                )
                .trim();
        }

        const slug = getProblemSlug();

        if (!title) {
            title = slugToTitle(slug);
        }

        let difficulty = null;

        const bodyText = document.body?.innerText || "";

        const match = bodyText.match(
            /\b(Easy|Medium|Hard|School|Basic)\b/i
        );

        if (match) {
            difficulty =
                match[1].charAt(0).toUpperCase() +
                match[1].slice(1).toLowerCase();
        }

        return {
            platform: platform.id,
            problemTitle: title || "Coding Problem",
            externalProblemId: slug,
            difficulty: difficulty,
            topic: null
        };
    }

    // ==================================================
    // 6. SUBMIT BUTTON DETECTION
    // ==================================================

    function isSubmitButton(target) {
        if (!target || !target.closest) {
            return false;
        }

        const button = target.closest(
            "button, input[type='submit'], [role='button']"
        );

        if (!button || button.disabled) {
            return false;
        }

        const label = [
            button.innerText,
            button.value,
            button.getAttribute("aria-label"),
            button.getAttribute("title"),
            button.getAttribute("data-testid")
        ]
            .filter(Boolean)
            .join(" ")
            .replace(/\s+/g, " ")
            .trim();

        if (!/\bsubmit\b/i.test(label)) {
            return false;
        }

        if (/\b(run|test|reset|cancel)\b/i.test(label)) {
            return false;
        }

        return true;
    }

    // ==================================================
    // 7. UNIQUE CAPTURE EVENT ID
    // ==================================================

    function createCaptureEventId() {
        if (
            typeof crypto !== "undefined" &&
            typeof crypto.randomUUID === "function"
        ) {
            return crypto.randomUUID();
        }

        return "cp-" +
            Date.now() +
            "-" +
            Math.random().toString(16).slice(2);
    }

    // ==================================================
    // 8. SUBMISSION METADATA
    // ==================================================

    function findExternalSubmissionId(platform) {
        const path = location.pathname;
        const query = new URLSearchParams(location.search);

        let match = null;

        if (platform.id === "LEETCODE") {
            match = path.match(
                /\/submissions\/detail\/([A-Za-z0-9_-]+)/i
            ) || path.match(
                /\/problems\/[^/]+\/submissions\/([A-Za-z0-9_-]+)/i
            );
        } else if (platform.id === "CODECHEF") {
            match = path.match(
                /\/(?:viewsolution|status)\/([A-Za-z0-9_-]+)/i
            );
        } else {
            match = path.match(
                /\/submissions?\/([A-Za-z0-9_-]+)/i
            );
        }

        if (match) {
            return match[1].slice(0, 150);
        }

        const queryId =
            query.get("submissionId") ||
            query.get("submission_id");

        return queryId
            ? queryId.slice(0, 150)
            : null;
    }

    function findLanguage(rawText) {
        const pattern =
            /(JavaScript|TypeScript|Java|Python\s*3?|C\+\+|C#|Go|Golang|Rust|Kotlin|Swift|Ruby|PHP|Scala)/i;

        const explicit = (rawText || "").match(
            /Language\s*[:\-]?\s*(JavaScript|TypeScript|Java|Python\s*3?|C\+\+|C#|Go|Golang|Rust|Kotlin|Swift|Ruby|PHP|Scala)/i
        );

        if (explicit) {
            return explicit[1].slice(0, 100);
        }

        const controls = document.querySelectorAll(
            "select, [aria-label*='language' i], [data-testid*='language' i]"
        );

        for (let i = 0; i < controls.length; i++) {
            const control = controls[i];

            let value = control.value || "";

            if (
                control.tagName === "SELECT" &&
                control.selectedOptions.length > 0
            ) {
                value += " " +
                    control.selectedOptions[0].textContent;
            }

            value += " " +
                (control.getAttribute("aria-label") || "");

            const match = value.match(pattern);

            if (match) {
                return match[1].slice(0, 100);
            }
        }

        return null;
    }

    function parseRuntimeMs(text) {
        const match = (text || "").match(
            /(?:runtime|time)\s*[:=]?\s*([\d.]+)\s*(ms|milliseconds?|s|sec|seconds?)\b/i
        );

        if (!match) return null;

        const value = Number(match[1]);

        if (!Number.isFinite(value) || value < 0) {
            return null;
        }

        return Math.round(
            /^s|sec|second/i.test(match[2])
                ? value * 1000
                : value
        );
    }

    function parseMemoryKb(text) {
        const match = (text || "").match(
            /memory\s*[:=]?\s*([\d.]+)\s*(kb|kib|mb|mib|gb|gib)\b/i
        );

        if (!match) return null;

        const value = Number(match[1]);

        if (!Number.isFinite(value) || value < 0) {
            return null;
        }

        const unit = match[2].toLowerCase();

        if (unit === "mb" || unit === "mib") {
            return Math.round(value * 1024);
        }

        if (unit === "gb" || unit === "gib") {
            return Math.round(value * 1024 * 1024);
        }

        return Math.round(value);
    }

    function formatLocalDateTime(date) {
        const pad = value => String(value).padStart(2, "0");

        return date.getFullYear() + "-" +
            pad(date.getMonth() + 1) + "-" +
            pad(date.getDate()) + "T" +
            pad(date.getHours()) + ":" +
            pad(date.getMinutes()) + ":" +
            pad(date.getSeconds());
    }

    // ==================================================
    // 9. BACKGROUND COMMUNICATION
    // ==================================================

    function sendMessage(payload) {
        try {
            if (!chrome?.runtime?.id) {
                console.error(
                    "CodePulse: extension context unavailable."
                );
                return;
            }

            chrome.runtime.sendMessage(payload, response => {
                if (chrome.runtime.lastError) {
                    console.error(
                        "CodePulse background message error:",
                        chrome.runtime.lastError.message
                    );
                    return;
                }

                console.log(
                    "CodePulse background response:",
                    payload.type,
                    response
                );
            });
        } catch (error) {
            console.error(
                "CodePulse message failed:",
                error
            );
        }
    }

    // ==================================================
    // 10. BASELINE SNAPSHOT
    // ==================================================

    function createBaseline(platform) {
        const candidates = getResultCandidates(platform);

        const elements = new Set();
        const texts = new Map();

        for (let i = 0; i < candidates.length; i++) {
            const candidate = candidates[i];

            elements.add(candidate.element);

            texts.set(
                candidate.element,
                candidate.verdictText
            );
        }

        return {
            elements: elements,
            texts: texts
        };
    }

    // ==================================================
    // 11. FRESH RESULT VALIDATION
    // ==================================================

    function isFreshCandidate(candidate, attempt) {
        if (
            !candidate ||
            !candidate.element ||
            !candidate.element.isConnected
        ) {
            return false;
        }

        const existedBeforeSubmit =
            attempt.baseline.elements.has(candidate.element);

        // A newly created element is a fresh DOM candidate.
        if (!existedBeforeSubmit) {
            return true;
        }

        // An existing element is fresh only if its verdict line changed.
        const oldText =
            attempt.baseline.texts.get(candidate.element);

        if (
            oldText &&
            oldText !== candidate.verdictText
        ) {
            return true;
        }

        return false;
    }

    function findFreshResult(attempt) {
        const candidates = getResultCandidates(
            attempt.platform
        );
console.log("CODEPULSE DEBUG:", {
    candidateCount: candidates.length,
    baselineCount: attempt.baseline.elements.size,
    candidates: candidates.map(candidate => ({
        verdict: candidate.verdict,
        text: candidate.verdictText,
        isNewElement: !attempt.baseline.elements.has(candidate.element),
        connected: candidate.element.isConnected
    }))
});
        for (let i = 0; i < candidates.length; i++) {
            if (isFreshCandidate(candidates[i], attempt)) {
                return candidates[i];
            }
        }

        return null;
    }

    // ==================================================
    // 12. START SUBMISSION ATTEMPT
    // ==================================================

    function startSubmissionAttempt() {
        const platform = getPlatform();

        if (!platform) return;

        const now = Date.now();

        // Prevent click and form-submit from creating two attempts.
        if (now - lastStartTime < 1200) {
            return;
        }

        lastStartTime = now;

        if (activeAttempt) {
            console.warn(
                "CodePulse: previous submission is still being tracked. " +
                "New submission start ignored."
            );
            return;
        }

        const attempt = {
            platform: platform,

            problem: getProblemDetails(platform),

            captureEventId: createCaptureEventId(),

            startedAt: now,

            baseline: createBaseline(platform),

            candidateElement: null,
            candidateText: null,
            candidateVerdict: null,

            resultUpdatedAt: 0,

            finalized: false
        };

        activeAttempt = attempt;

        sendMessage({
            type: "SUBMISSION_STARTED",
            captureEventId: attempt.captureEventId,
            platform: platform.id,
            problem: attempt.problem
        });

        console.log(
            "CodePulse: submission started",
            platform.name,
            attempt.problem.externalProblemId,
            attempt.captureEventId
        );

        pollTimer = setInterval(
            checkSubmissionResult,
            POLL_INTERVAL_MS
        );

        checkSubmissionResult();
    }

    // ==================================================
    // 13. CHECK SUBMISSION RESULT
    // ==================================================

    function checkSubmissionResult() {
        const attempt = activeAttempt;

        if (!attempt || attempt.finalized) {
            return;
        }

        const now = Date.now();

        if (now - attempt.startedAt >= MAX_WAIT_MS) {
    console.warn(
        "CodePulse: timeout waiting for a fresh verdict.",
        attempt.captureEventId
    );

    stopPolling();
    activeAttempt = null;

    return;
}

        const candidate = findFreshResult(attempt);

if (!candidate) {
    console.log("CODEPULSE DEBUG: No fresh candidate.");
    return;
}

console.log("CODEPULSE DEBUG: Fresh candidate accepted.", {
    verdict: candidate.verdict,
    text: candidate.verdictText,
    connected: candidate.element.isConnected
});

        const candidateChanged =
            attempt.candidateElement !== candidate.element ||
            attempt.candidateText !== candidate.verdictText;

        if (candidateChanged) {
            attempt.candidateElement = candidate.element;
            attempt.candidateText = candidate.verdictText;
            attempt.candidateVerdict = candidate.verdict;
            attempt.resultUpdatedAt = now;

            console.log(
                "CodePulse: fresh result detected",
                candidate.verdict,
                candidate.verdictText,
                attempt.captureEventId
            );

            return;
        }

        const resultIsStable =
            now - attempt.resultUpdatedAt >= RESULT_STABLE_MS;

        const enoughTimePassed =
            now - attempt.startedAt >= MIN_RESULT_WAIT_MS;

        if (resultIsStable && enoughTimePassed) {
            finalizeSubmission(candidate, attempt);
        }
    }

    // ==================================================
    // 14. STOP POLLING
    // ==================================================

    function stopPolling() {
        if (pollTimer) {
            clearInterval(pollTimer);
            pollTimer = null;
        }
    }

    // ==================================================
    // 15. FINALIZE SUBMISSION
    // ==================================================

    function finalizeSubmission(candidate, attempt) {
        if (
            !attempt ||
            attempt.finalized ||
            activeAttempt !== attempt
        ) {
            return;
        }

        // Prevent duplicate finalization.
        attempt.finalized = true;

        const now = new Date();

        const rawVerdict = candidate.verdictText;
        const verdict = candidate.verdict;

        const submission = {
            platform: attempt.platform.id,

            externalProblemId:
                attempt.problem.externalProblemId,

            externalSubmissionId:
                findExternalSubmissionId(attempt.platform),

            captureEventId:
                attempt.captureEventId,

            problemTitle:
                attempt.problem.problemTitle,

            difficulty:
                attempt.problem.difficulty,

            topic:
                attempt.problem.topic,

            verdict: verdict,

            rawVerdict:
                rawVerdict.slice(0, 100),

            language:
                findLanguage(rawVerdict),

            runtimeMs:
                parseRuntimeMs(rawVerdict),

            memoryKb:
                parseMemoryKb(rawVerdict),

            attemptNumber: null,

            submittedAt:
                formatLocalDateTime(now)
        };

        stopPolling();

        // Release the active attempt after building its payload.
        activeAttempt = null;

        sendMessage({
            type: "SUBMISSION_FINALIZED",

            captureEventId:
                attempt.captureEventId,

            submission: submission
        });

        console.log(
            "CodePulse: finalized submission captured",
            submission
        );
    }

    // ==================================================
    // 16. MUTATION OBSERVER
    // ==================================================

    observer = new MutationObserver(() => {
        if (!activeAttempt) return;

        // A mutation alone is NOT proof of a new result.
        // Always verify candidate identity and verdict first.
        checkSubmissionResult();
    });

    if (document.documentElement) {
        observer.observe(document.documentElement, {
            childList: true,
            subtree: true,
            characterData: true
        });
    }

    // ==================================================
    // 17. SUBMIT CLICK LISTENER
    // ==================================================

    document.addEventListener(
        "click",
        event => {
            if (isSubmitButton(event.target)) {
                startSubmissionAttempt();
            }
        },
        true
    );

    // ==================================================
    // 18. FORM SUBMIT LISTENER
    // ==================================================

    document.addEventListener(
        "submit",
        event => {
            const form = event.target;

            if (!form || !form.querySelector) {
                return;
            }

            const button = form.querySelector(
                "button[type='submit'], input[type='submit']"
            );

            if (button && isSubmitButton(button)) {
                startSubmissionAttempt();
            }
        },
        true
    );

})();
