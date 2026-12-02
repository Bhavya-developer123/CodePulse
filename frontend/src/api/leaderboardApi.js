
import apiClient from "./apiClient";

const leaderboardApi = {

    getLeaderboard: () =>
        apiClient.get("/api/v1/leaderboard")

};

export default leaderboardApi;
