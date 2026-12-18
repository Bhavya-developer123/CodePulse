
async function cpBuildSubmission(data) {

    const slug =
        data.problemSlug ||
        data.externalProblemId;

    if (!slug || slug === "unknown-problem") {
        throw new Error(
            "CodePulse: Valid external problem ID is missing."
        );
    }

    const submissionId =
        data.externalSubmissionId ||
        data.submissionId;

    if (!submissionId) {
        throw new Error(
            "CodePulse: LeetCode submission ID is missing."
        );
    }

    const attemptNumber =
        data.attemptNumber ??
        await cpNextAttempt(slug);

    return {
        platform: data.platform || "LEETCODE",

        problemTitle: data.problemTitle || slug,

        verdict: cpNormalizeVerdict(
            data.verdict || data.rawVerdict
        ),

        externalProblemId: slug,

        externalSubmissionId: String(submissionId),

        captureEventId:
            data.captureEventId || crypto.randomUUID(),

        difficulty: data.difficulty || null,

        topic: data.topic || null,

        rawVerdict: data.rawVerdict || data.verdict || null,

        language: data.language || null,

        runtimeMs: data.runtimeMs ?? null,

        memoryKb: data.memoryKb ?? null,

        attemptNumber: attemptNumber,

        submittedAt:
            data.submittedAt || new Date().toISOString()
    };
}

function cpNormalizeVerdict(raw) {

    const value = String(raw || "")
        .trim()
        .toLowerCase()
        .replace(/[_-]+/g, " ")
        .replace(/\s+/g, " ");

    const verdicts = {
        "accepted": "ACCEPTED",
        "wrong answer": "WRONG_ANSWER",
        "time limit exceeded": "TIME_LIMIT_EXCEEDED",
        "memory limit exceeded": "MEMORY_LIMIT_EXCEEDED",
        "compile error": "COMPILATION_ERROR",
        "compilation error": "COMPILATION_ERROR",
        "runtime error": "RUNTIME_ERROR",
        "output limit exceeded": "OUTPUT_LIMIT_EXCEEDED",
        "presentation error": "PRESENTATION_ERROR",
        "internal error": "OTHER",
        "unknown error": "OTHER"
    };

    return verdicts[value] || "OTHER";
}
