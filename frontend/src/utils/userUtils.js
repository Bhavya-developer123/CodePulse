import { getToken } from "./auth";

export function getCurrentUsername() {

    const token = getToken();

    if (!token) {
        return null;
    }

    try {

        const payload = token.split(".")[1];

        const base64 = payload
            .replace(/-/g, "+")
            .replace(/_/g, "/");

        const decoded = JSON.parse(
            atob(base64)
        );

        return (
            decoded.sub ||
            decoded.email ||
            decoded.username ||
            null
        );

    } catch (error) {

        console.error("Unable to decode JWT:", error);

        return null;
    }
}