import apiClient from "./apiClient";

const profileApi = {
    getMyProfile: () =>
        apiClient.get("/profile/me"),

    updateMyProfile: (data) =>
        apiClient.put("/profile/me", data)
};

export default profileApi;