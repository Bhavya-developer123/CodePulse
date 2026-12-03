
import apiClient from "./apiClient";

const statsApi = {

    getStats: (username) =>
        apiClient.get(
            `/stats/${encodeURIComponent(username)}`
        ),

    getWeeklyProgress: (username) =>
        apiClient.get(
            `/weekly-progress/${encodeURIComponent(username)}`
        ),

    getStreak: (username) =>
        apiClient.get(
            `/streak/${encodeURIComponent(username)}`
        )

};

export default statsApi;
