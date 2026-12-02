import apiClient from "./apiClient";

const dashboardApi = {
    getDashboard: () => apiClient.get("/api/v1/dashboard")
};

export default dashboardApi;