

# ConfigGuard 🛡️

### Cybersecurity Configuration Monitoring & Vulnerability Detection Platform

ConfigGuard is a MERN-stack cybersecurity application designed to identify potential security weaknesses in application environment configurations. It helps developers detect common configuration risks, review security findings, manage vulnerabilities, and monitor scan results through a centralized dashboard.

---

## 🚀 Features

- **Configuration Management:** Create and manage Development, Staging, and Production configurations.
- **Environment File Scanner:** Upload and scan `.env` files to identify potential security risks.
- **Security Vulnerability Detection:** Detect missing required environment variables, weak JWT secrets, placeholder credentials, duplicate keys, and debug settings.
- **CORS Configuration Checks:** Identify potential risks in supported CORS-related environment settings.
- **Security Score:** Generate a security score out of 100 based on detected issues.
- **Vulnerability Management:** View detected vulnerabilities and manage their status.
- **Scan History:** Review previous security scan results.
- **Interactive Dashboard:** Monitor configurations, security scores, vulnerabilities, and scan activity.
- **Dark and Light Mode:** Switch between dashboard themes.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| JavaScript | Application logic |
| CSS | User interface styling |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB | Database |
| Mongoose | Database modelling |
| Multer | File upload handling |
| dotenv | Environment file parsing |
| Git and GitHub | Version control |
| Code0 | AI-assisted development tool |

---

## 🏗️ Application Architecture

ConfigGuard follows a client-server architecture using the MERN stack.

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B --> C[Express REST API]
    C --> D[Configuration Routes]
    C --> E[Scan Routes]
    C --> F[Environment Upload Route]
    D --> G[MongoDB Database]
    E --> H[Security Scan Service]
    F --> H
    H --> I[Security Findings]
    I --> J[Security Score]
    J --> B
    G --> B
```

### Architecture Components

**1. Frontend – React.js**

- Provides the dashboard and application interface.
- Allows users to manage configurations and environments.
- Displays security findings, scan results, and scan history.
- Communicates with the backend through REST APIs.

**2. Backend – Node.js and Express.js**

- Handles API requests from the frontend.
- Manages configuration and vulnerability operations.
- Processes uploaded environment files.
- Executes security scanning logic.

**3. Database – MongoDB**

- Stores configuration information.
- Stores scan records and vulnerability information.
- Uses Mongoose for database operations.

**4. Security Scanning Service**

- Analyses environment configuration data.
- Identifies potential security weaknesses.
- Assigns severity levels to detected issues.
- Calculates a security score.

---

## 🔍 Security Scanning

ConfigGuard provides two types of security scanning.

### 1. Configuration Scanning

Users can create and manage application configurations for different environments.

The scanner checks available configuration metadata for issues such as:

- Missing required environment variables.
- Duplicate environment variable keys.
- Disabled or unset variables.
- Potential configuration weaknesses.

Saved configurations store variable metadata rather than actual secret values. Therefore, this scan cannot verify the strength of the original secret values.

### 2. Environment File Scanning

Users can upload `.env` files to perform security checks on their environment variables.

The scanner checks for:

- Weak JWT secrets.
- Placeholder credentials.
- Missing required environment variables.
- Duplicate environment variable keys.
- Debug mode enabled.
- Potentially insecure configuration values.

Uploaded environment files are processed in memory for scanning. Raw uploaded secret values are not stored in the database.

---

## 📊 Application Screenshots

### 1. Dashboard

The dashboard provides an overview of configurations, security scores, detected vulnerabilities, and recent scan activity.

![ConfigGuard Dashboard](docs/screenshots/dashboard.png)

### 2. Environment File Scanner

The scanner analyses uploaded environment files and generates a security report containing detected issues, severity levels, and recommendations.

![Environment File Scanner](docs/screenshots/env-scanner.png)

### 3. Vulnerability Management

Displays detected vulnerabilities, their severity levels, descriptions, and status management.

![Vulnerability Management](docs/screenshots/vulnerabilities.png)

### 4. Scan History

Allows users to review previous security scans, their scores, statuses, and dates.

![Scan History](docs/screenshots/scan-history.png)

---

## 🤖 AI Development Experience – Code0

Code0, an AI-assisted development extension for Visual Studio Code, was installed as part of the ConfigGuard development environment.

AI-assisted development was used to support implementation, understand code, troubleshoot development issues, and improve the overall project structure.

The following are the key areas of AI-assisted development:

1. **Security Scanner Development:** Assistance with understanding and improving environment configuration scanning logic.
2. **Backend API Development:** Assistance with Express routes, API integration, and backend error handling.
3. **Frontend Development:** Assistance with React components, application state management, and frontend-backend integration.
4. **Security Review:** Assistance with identifying potential weaknesses in environment file handling and configuration validation.
5. **Testing and Debugging:** Assistance with troubleshooting errors and reviewing security scanning scenarios.

Code suggestions were reviewed against the application's requirements and tested during development.

---

## 🧪 Security Testing

Security scanning functionality covers scenarios including:

- Missing required environment variables.
- Weak or predictable JWT secrets.
- Placeholder credentials.
- Duplicate environment variable keys.
- Debug configuration issues.

These checks help identify common configuration weaknesses and provide developers with findings to investigate.

---

## 🔐 Security Considerations

- Uploaded environment files are processed in memory.
- Raw uploaded secret values are not stored in the database.
- Security findings are based on predefined checks and heuristic analysis.
- Findings should be reviewed before making security decisions.
- The scanner does not guarantee that an application is completely secure.
- Production deployment should include authentication, authorization, HTTPS, rate limiting, and appropriate CORS restrictions.
- Real production secrets should never be committed to GitHub.

---

## 🎯 Project Objective

The objective of ConfigGuard is to help developers identify common environment configuration mistakes before they become security problems.

The project demonstrates how a MERN-stack application can combine configuration management, security scanning, vulnerability tracking, and dashboard-based monitoring into one platform.

---

## 👨‍💻 Developer

**Shubham Tiwary**

- **Student ID:** 2023006759
- **Department:** Computer Science and Engineering
- **University:** GITAM University
- **GitHub Repository:** https://github.com/shubham200529/ConfigGuard

---

## 📁 Project Structure

```text
ConfigGuard/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── EnvScanner.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── index.html
│
├── server/
│   ├── config/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── scripts/
│   ├── server.js
│   └── package.json
│
├── docs/
│   └── screenshots/
│       ├── dashboard.png
│       ├── env-scanner.png
│       ├── vulnerabilities.png
│       └── scan-history.png
│
├── .gitignore
└── README.md
```

---

## ⚙️ Installation and Setup

### Prerequisites

Make sure the following tools are installed:

- Node.js
- npm
- MongoDB or MongoDB Atlas
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/shubham200529/ConfigGuard.git
cd ConfigGuard
```

### 2. Backend Setup

Navigate to the server directory:

```bash
cd server
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the server directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
NODE_ENV=development
```

Replace the MongoDB connection string with your own database connection string.

Start the backend server:

```bash
npm start
```

Backend URL:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open a new terminal from the project root directory.

Navigate to the client directory:

```bash
cd client
```

Install dependencies:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed in the terminal, usually:

```text
http://localhost:5173
```

### 4. Run the Application

Make sure both the backend and frontend servers are running.

Open the frontend in your browser and start using ConfigGuard.
📸 Application Screenshots
1. Dashboard
   The dashboard provides an overview of configuration security, scan results, and detected vulnerabilities.
   <img width="1910" height="1022" alt="image" src="https://github.com/user-attachments/assets/b1b41565-f479-45ab-8021-5690021b4bb0" />
2. Environment File Scanner
   Upload and scan .env files to identify potential security misconfigurations.
   <img width="1907" height="1031" alt="image" src="https://github.com/user-attachments/assets/48185756-a586-4299-bcb8-7228c4a8c32a" />
   <img width="1915" height="975" alt="image" src="https://github.com/user-attachments/assets/a4416ce1-591a-4396-9150-7b6c975d16ec" />
3.Vulnerability Management
Review detected security issues and their severity.
<img width="1913" height="975" alt="image" src="https://github.com/user-attachments/assets/67cb35bf-3c98-4db5-9804-a26c84a75f6b" />
4. Scan History
   View previous configuration scan results and track security findings.
   <img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/c2f8efe0-255f-437f-85a5-9fb422b02675" />






