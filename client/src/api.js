
const API_URL = "http://localhost:5000/api";

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error("Invalid response from backend");
  }

  if (!response.ok) {
    throw new Error(result.message || "Request failed");
  }

  return result;
}

export const api = {
  getConfigurations: () => request("/configurations"),

  createConfiguration: (data) =>
    request("/configurations", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getScans: () => request("/scans"),

  getVulnerabilities: () => request("/vulnerabilities"),

  getVulnerabilityStats: () =>
    request("/vulnerabilities/stats"),

  runScan: (configurationId) =>
    request(`/scans/${configurationId}`, {
      method: "POST",
      body: JSON.stringify({}),
    }),

  updateVulnerabilityStatus: (id, status) =>
    request(`/vulnerabilities/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
};
