
globalThis.CP_CONFIG = {
    BASE_URL: "http://localhost:8080",
    LOGIN_ENDPOINT: "/auth/login",
    SUBMISSION_ENDPOINT: "/api/v1/submissions"
};

async function cpLogin(email, password) {
    const config = globalThis.CP_CONFIG;

    const response = await fetch(
        config.BASE_URL + config.LOGIN_ENDPOINT,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            data.message || data.error || "Login failed"
        );
    }

    const token =
        data.token ||
        data.accessToken ||
        data.jwt ||
        data.data?.token ||
        data.data?.accessToken;

    if (!token) {
        throw new Error("JWT token not found in login response");
    }

    await cpSaveToken(
        token,
        data.user || data.data?.user || {}
    );

    return data;
}

async function cpSendSubmission(submission) {
    const config = globalThis.CP_CONFIG;

    if (!config) {
        throw new Error(
            "CodePulse API configuration was not loaded"
        );
    }

    const token = await cpGetToken();

    if (!token) {
        throw new Error("Please login to CodePulse first");
    }

    const response = await fetch(
        config.BASE_URL + config.SUBMISSION_ENDPOINT,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify(submission)
        }
    );

    const responseText = await response.text();

    let result = {};

    try {
        result = responseText ? JSON.parse(responseText) : {};
    } catch (_) {}

    const message = [
        result.message || "",
        result.error || "",
        responseText
    ].join(" ");

    // Correct 409 or the backend's current wrapped 500/409.
    if (
        response.status === 409 ||
        /409\s+CONFLICT/i.test(message) ||
        /submission already exists/i.test(message)
    ) {
        console.warn(
            "CodePulse: submission already exists. " +
            "Marking it as synchronized.",
            submission.externalSubmissionId
        );

        return {
            success: true,
            duplicate: true
        };
    }

    if (!response.ok) {
        throw new Error(
            "Backend rejected submission: " +
            response.status + " " + responseText
        );
    }

    return {
        success: true,
        duplicate: false,
        data: result
    };
}
