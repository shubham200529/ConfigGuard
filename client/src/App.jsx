
import React, { useEffect, useState } from "react";
import EnvScanner from "./EnvScanner";
import "./App.css";

const API = "http://localhost:5000/api";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState("");

  const [configurations, setConfigurations] = useState([]);
  const [scans, setScans] = useState([]);
  const [vulnerabilities, setVulnerabilities] = useState([]);
  const [vulnerabilityStats, setVulnerabilityStats] = useState({});

  const [selectedConfig, setSelectedConfig] = useState("");
  const [configName, setConfigName] = useState("");
  const [environment, setEnvironment] = useState("Development");

  const [variables, setVariables] = useState([
    { key: "DATABASE_URL", value: "" },
    { key: "JWT_SECRET", value: "" },
    { key: "API_KEY", value: "" }
  ]);

  const [scanResult, setScanResult] = useState(null);

  const notify = (message) => {
    setNotification(message);
    setTimeout(() => setNotification(""), 3500);
  };

  const request = async (endpoint, options = {}) => {
    const response = await fetch(`${API}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {})
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Something went wrong.");
    }

    return data;
  };

  const getArray = (response) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.configurations)) return response.configurations;
    if (Array.isArray(response?.scans)) return response.scans;
    if (Array.isArray(response?.vulnerabilities)) return response.vulnerabilities;
    return [];
  };

  const loadData = async () => {
    setLoading(true);

    try {
      const [
        configData,
        scanData,
        vulnData,
        statsData
      ] = await Promise.all([
        request("/configurations"),
        request("/scans"),
        request("/vulnerabilities"),
        request("/vulnerabilities/stats")
      ]);

      const savedConfigs = getArray(configData);
      const savedScans = getArray(scanData);
      const savedVulnerabilities = getArray(vulnData);

      setConfigurations(savedConfigs);
      setScans(savedScans);
      setVulnerabilities(savedVulnerabilities);

      setVulnerabilityStats(
        statsData?.data || statsData?.stats || statsData || {}
      );

      setSelectedConfig(current => {
        if (savedConfigs.length === 0) return "";

        return savedConfigs.some(config => config._id === current)
          ? current
          : savedConfigs[0]._id;
      });

    } catch (error) {
      console.error("Load error:", error);
      notify(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const saveConfiguration = async (e) => {
    e.preventDefault();

    if (!configName.trim()) {
      notify("Please enter a configuration name.");
      return;
    }

    const cleanVariables = variables.map(variable => ({
      key: variable.key.trim(),
      value: variable.value
    }));

    if (cleanVariables.some(v => !v.key || !v.value.trim())) {
      notify("Please complete all environment variables.");
      return;
    }

    const keys = cleanVariables.map(v => v.key.toUpperCase());

    if (new Set(keys).size !== keys.length) {
      notify("Duplicate variable names are not allowed.");
      return;
    }

    setLoading(true);

    try {
      const result = await request("/configurations", {
        method: "POST",
        body: JSON.stringify({
          name: configName.trim(),
          environment,
          variables: cleanVariables
        })
      });

      notify(result.message || "Configuration saved successfully!");

      setConfigName("");
      setVariables([
        { key: "DATABASE_URL", value: "" },
        { key: "JWT_SECRET", value: "" },
        { key: "API_KEY", value: "" }
      ]);

      await loadData();

      if (result.data?._id) {
        setSelectedConfig(result.data._id);
      }

    } catch (error) {
      console.error("Save error:", error);
      notify(error.message);
    } finally {
      setLoading(false);
    }
  };

  const runScan = async () => {
    if (!selectedConfig) {
      notify("Please select a configuration first.");
      return;
    }

    setLoading(true);
    setScanResult(null);

    try {
      const result = await request(`/scans/${selectedConfig}`, {
        method: "POST"
      });

      const scan = result.data?.scan;

      if (!scan) {
        throw new Error("Scan completed, but no scan report was returned.");
      }

      setScanResult(scan);

      notify(result.message || "Security scan completed successfully!");

      await loadData();

    } catch (error) {
      console.error("Scan error:", error);
      notify(error.message);
    } finally {
      setLoading(false);
    }
  };

  const updateVulnerability = async (id, status) => {
    if (!id) {
      notify("Vulnerability ID is missing.");
      return;
    }

    try {
      await request(`/vulnerabilities/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      });

      notify("Vulnerability updated successfully.");
      await loadData();

    } catch (error) {
      console.error("Vulnerability update error:", error);
      notify(error.message);
    }
  };

  const addVariable = () => {
    setVariables(current => [
      ...current,
      { key: "", value: "" }
    ]);
  };

  const removeVariable = (index) => {
    setVariables(current =>
      current.filter((_, i) => i !== index)
    );
  };

  const updateVariable = (index, field, value) => {
    setVariables(current =>
      current.map((variable, i) =>
        i === index
          ? { ...variable, [field]: value }
          : variable
      )
    );
  };

  const formatDate = (date) => {
    if (!date) return "—";

    const parsed = new Date(date);

    return Number.isNaN(parsed.getTime())
      ? "—"
      : parsed.toLocaleString();
  };

  const latestScan = scans[0] || {};

  const stats = [
    {
      title: "Configurations",
      value: configurations.length,
      description: "Total configurations",
      icon: "▣"
    },
    {
      title: "Security Score",
      value: latestScan.score ?? "—",
      description: "Latest scan score",
      icon: "◎"
    },
    {
      title: "Total Issues",
      value: vulnerabilities.length,
      description: "Detected vulnerabilities",
      icon: "△"
    },
    {
      title: "Critical Issues",
      value: vulnerabilities.filter(
        v => String(v.severity).toLowerCase() === "critical"
      ).length,
      description: "Require attention",
      icon: "!"
    }
  ];

  const navigation = [
    { name: "Dashboard", icon: "▦" },
    { name: "Configuration Scan", icon: "⌕" },
    { name: "Environment File Scanner", icon: "⌘" },
    { name: "Vulnerabilities", icon: "△" },
    { name: "Environments", icon: "⚙" },
    { name: "Scan History", icon: "◷" }
  ];

  const renderDashboard = () => (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">OVERVIEW</span>
          <h1>Dashboard</h1>
          <p>Monitor your configuration security.</p>
        </div>

        <button onClick={() => setActivePage("Configuration Scan")}>
          + New Scan
        </button>
      </div>

      <div className="stats-grid">
        {stats.map((stat, index) => (
          <div className="stat-card" key={index}>
            <div className="stat-top">
              <h3>{stat.title}</h3>
              <span>{stat.icon}</span>
            </div>

            <h2>{stat.value}</h2>
            <p>{stat.description}</p>
          </div>
        ))}
      </div>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Recent Scans</h2>
            <p>Your latest security scan activity.</p>
          </div>

          <span className="live-badge">● Live Data</span>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Configuration</th>
                <th>Score</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {scans.slice(0, 5).map((scan, index) => (
                <tr key={scan._id || index}>
                  <td>
                    {scan.configuration?.name ||
                      scan.configurationName ||
                      scan.configName ||
                      "Configuration"}
                  </td>

                  <td>{scan.score ?? "—"}/100</td>

                  <td>
                    <span className="severity medium">
                      {scan.status || "Completed"}
                    </span>
                  </td>

                  <td>{formatDate(scan.createdAt || scan.date)}</td>
                </tr>
              ))}

              {scans.length === 0 && (
                <tr>
                  <td colSpan="4">No scans available yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );

  const renderScan = () => (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">SECURITY ANALYSIS</span>
          <h1>Configuration Scan</h1>
          <p>Analyze your configuration for security weaknesses.</p>
        </div>
      </div>

      <section className="panel scan-panel">
        <h2>Start Security Scan</h2>
        <p>Select a saved configuration to begin security analysis.</p>

        <label>Select Configuration</label>

        <select
          value={selectedConfig}
          onChange={e => setSelectedConfig(e.target.value)}
        >
          <option value="">Choose configuration</option>

          {configurations.map(config => (
            <option key={config._id} value={config._id}>
              {config.name} ({config.environment})
            </option>
          ))}
        </select>

        {configurations.length === 0 && (
          <p>No configurations found. Create one in Environments.</p>
        )}

        <button
          onClick={runScan}
          disabled={loading || !selectedConfig}
        >
          {loading ? "Scanning..." : "Start Scan"}
        </button>

        {scanResult && (
          <div className="scan-result">
            <h2>Scan Results</h2>
            <h1>{scanResult.score ?? "—"}/100</h1>
            <p>{scanResult.status || "Scan completed"}</p>
            <p>Total Issues: {scanResult.issues?.length ?? 0}</p>
          </div>
        )}
      </section>
    </>
  );

  const renderVulnerabilities = () => (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">THREAT MANAGEMENT</span>
          <h1>Vulnerabilities</h1>
          <p>Identify and manage security issues.</p>
        </div>
      </div>

      <section className="panel">
        <h2>Detected Vulnerabilities</h2>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Vulnerability</th>
                <th>Severity</th>
                <th>Description</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {vulnerabilities.map((v, index) => (
                <tr key={v._id || index}>
                  <td>{v.title || v.name || v.key || v.type || "Security Issue"}</td>

                  <td>
                    <span className={`severity ${String(
                      v.severity || "low"
                    ).toLowerCase()}`}>
                      {v.severity || "Low"}
                    </span>
                  </td>

                  <td>{v.description || v.message || "—"}</td>
                  <td>{v.status || "Open"}</td>

                  <td>
                    <select
                      value={v.status || "Open"}
                      onChange={e =>
                        updateVulnerability(v._id, e.target.value)
                      }
                    >
                      <option value="Open">Open</option>
                      <option value="Resolved">Resolved</option>
                      <option value="In Progress">In Progress</option>
                    </select>
                  </td>
                </tr>
              ))}

              {vulnerabilities.length === 0 && (
                <tr>
                  <td colSpan="5">No vulnerabilities detected.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );

  const renderEnvironments = () => (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">CONFIGURATION MANAGEMENT</span>
          <h1>Environments</h1>
          <p>Manage your application configurations.</p>
        </div>
      </div>

      <section className="panel">
        <h2>Create Configuration</h2>

        <form onSubmit={saveConfiguration}>
          <label>Configuration Name</label>

          <input
            required
            value={configName}
            onChange={e => setConfigName(e.target.value)}
            placeholder="Enter configuration name"
          />

          <label>Environment</label>

          <select
            value={environment}
            onChange={e => setEnvironment(e.target.value)}
          >
            <option value="Development">Development</option>
            <option value="Staging">Staging</option>
            <option value="Production">Production</option>
          </select>

          <h3>Environment Variables</h3>

          {variables.map((variable, index) => (
            <div className="variable-row" key={index}>
              <input
                placeholder="Variable name"
                value={variable.key}
                onChange={e =>
                  updateVariable(index, "key", e.target.value)
                }
                required
              />

              <input
                placeholder="Variable value"
                type="password"
                value={variable.value}
                onChange={e =>
                  updateVariable(index, "value", e.target.value)
                }
                required
              />

              <button
                type="button"
                className="danger"
                onClick={() => removeVariable(index)}
                disabled={variables.length === 1}
              >
                Remove
              </button>
            </div>
          ))}

          <button type="button" onClick={addVariable}>
            + Add Variable
          </button>

          <button type="submit" disabled={loading}>
            {loading ? "Saving..." : "Save Configuration"}
          </button>
        </form>

        <p className="form-note">
          Security note: the backend stores variable metadata, not the raw
          secret values. Use Environment File Scanner to scan actual .env
          file contents.
        </p>
      </section>

      <section className="panel">
        <h2>Saved Configurations</h2>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Environment</th>
                <th>Variables</th>
                <th>Created</th>
              </tr>
            </thead>

            <tbody>
              {configurations.map((config, index) => (
                <tr key={config._id || index}>
                  <td>{config.name}</td>
                  <td>{config.environment}</td>
                  <td>{config.variables?.length || 0}</td>
                  <td>{formatDate(config.createdAt)}</td>
                </tr>
              ))}

              {configurations.length === 0 && (
                <tr>
                  <td colSpan="4">No saved configurations yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );

  const renderHistory = () => (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">ACTIVITY</span>
          <h1>Scan History</h1>
          <p>Review previous security scans.</p>
        </div>
      </div>

      <section className="panel">
        <h2>All Scan Records</h2>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Configuration</th>
                <th>Security Score</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {scans.map((scan, index) => (
                <tr key={scan._id || index}>
                  <td>
                    {scan.configuration?.name ||
                      scan.configurationName ||
                      scan.configName ||
                      "Configuration"}
                  </td>

                  <td>{scan.score ?? "—"}/100</td>
                  <td>{scan.status || "Completed"}</td>
                  <td>{formatDate(scan.createdAt || scan.date)}</td>
                </tr>
              ))}

              {scans.length === 0 && (
                <tr>
                  <td colSpan="4">No scan history available.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );

  const renderPage = () => {
    switch (activePage) {
      case "Dashboard":
        return renderDashboard();

      case "Configuration Scan":
        return renderScan();

      case "Environment File Scanner":
        return <EnvScanner />;

      case "Vulnerabilities":
        return renderVulnerabilities();

      case "Environments":
        return renderEnvironments();

      case "Scan History":
        return renderHistory();

      default:
        return renderDashboard();
    }
  };

  return (
    <div className={`app-layout ${darkMode ? "dark-mode" : "light-mode"}`}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">✦</div>

          <div>
            <h2>ConfigGuard</h2>
            <span>SECURITY PLATFORM</span>
          </div>
        </div>

        <p className="menu-heading">MAIN MENU</p>

        <nav>
          {navigation.map(item => (
            <button
              key={item.name}
              className={`nav-item ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <p className="menu-heading preferences-heading">
          PREFERENCES
        </p>

        <button className="nav-item" onClick={loadData}>
          <span>↻</span>
          Refresh Data
        </button>

        <button
          className="theme-toggle"
          onClick={() => setDarkMode(!darkMode)}
        >
          <span>{darkMode ? "☀" : "☾"}</span>
          {darkMode ? "Light Mode" : "Dark Mode"}
        </button>

        <div className="sidebar-profile">
          <div className="avatar">A</div>

          <div>
            <strong>Administrator</strong>
            <small>Security Manager</small>
          </div>

          <span className="online-dot"></span>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span>WORKSPACE</span>
            <p>Security Management / {activePage}</p>
          </div>

          <div className="system-status">
            <span className="online-dot"></span>
            System Operational
          </div>
        </header>

        {notification && (
          <div className="notification">
            {notification}
            <button onClick={() => setNotification("")}>×</button>
          </div>
        )}

        {loading && (
          <p className="loading">Loading data...</p>
        )}

        <div className="page-content">
          {renderPage()}
        </div>

        <footer>
          <span>
            ConfigGuard © 2026 · Cybersecurity Configuration Monitoring
          </span>

          <span className="footer-status">
            ● System Status: Operational
          </span>
        </footer>
      </main>
    </div>
  );
}

export default App;
