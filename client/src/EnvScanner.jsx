
import React, { useState } from "react";

const API_URL = "http://localhost:5000/api";

export default function EnvScanner() {
  const [file, setFile] = useState(null);
  const [environment, setEnvironment] = useState("Development");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleScan = async () => {
    if (!file) {
      setError("Please select an environment file.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const formData = new FormData();

      formData.append("envFile", file);
      formData.append("environment", environment);

      const response = await fetch(`${API_URL}/env-scan`, {
        method: "POST",
        body: formData
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Scan failed.");
      }

      setResult(data.data);

    } catch (err) {
      setError(err.message || "Unable to scan file.");
    } finally {
      setLoading(false);
    }
  };

  const resetScanner = () => {
    setFile(null);
    setResult(null);
    setError("");
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">ENVIRONMENT SECURITY</span>
          <h1>Environment File Scanner</h1>
          <p>Upload and analyze your .env file for security risks.</p>
        </div>
      </div>

      <section className="panel scan-panel">
        <h2>Upload Environment File</h2>

        <p>
          Select a .env file. Its contents are analyzed in memory
          and are not saved to the database.
        </p>

        <label>Environment</label>

        <select
          value={environment}
          onChange={e => setEnvironment(e.target.value)}
        >
          <option value="Development">Development</option>
          <option value="Staging">Staging</option>
          <option value="Production">Production</option>
        </select>

        <label>Environment File</label>

        <input
          type="file"
          accept=".env"
          onChange={e => {
            setFile(e.target.files?.[0] || null);
            setResult(null);
            setError("");
          }}
        />

        {file && (
          <p>
            Selected file: <strong>{file.name}</strong>
          </p>
        )}

        {error && (
          <div className="notification">
            {error}
          </div>
        )}

        <button
          onClick={handleScan}
          disabled={loading || !file}
        >
          {loading ? "Scanning..." : "Scan Environment File"}
        </button>

        {result && (
          <div className="scan-result">
            <h2>Security Report</h2>

            <h1>{result.score}/100</h1>

            <p>
              Status: <strong>{result.status}</strong>
            </p>

            <p>
              Total Issues: {result.totalIssues}
            </p>

            {result.issues?.length > 0 ? (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Variable</th>
                      <th>Issue</th>
                      <th>Severity</th>
                      <th>Recommendation</th>
                    </tr>
                  </thead>

                  <tbody>
                    {result.issues.map((issue, index) => (
                      <tr key={`${issue.type}-${issue.key}-${index}`}>
                        <td>{issue.key}</td>
                        <td>{issue.message}</td>
                        <td>
                          <span className={`severity ${issue.severity.toLowerCase()}`}>
                            {issue.severity}
                          </span>
                        </td>
                        <td>{issue.recommendation}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p>No security issues detected.</p>
            )}

            <button
              type="button"
              onClick={resetScanner}
              className="danger"
            >
              Scan Another File
            </button>
          </div>
        )}
      </section>
    </>
  );
}
