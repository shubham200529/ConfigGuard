

# ConfigGuard 🛡️

### Cybersecurity Configuration Monitoring & Vulnerability Detection Platform

ConfigGuard is a MERN-stack cybersecurity project designed to identify potential security weaknesses in application environment configurations. It helps developers detect common configuration risks, review security findings, and monitor scan results through a centralized dashboard.

## 🚀 Features

- **Configuration Management:** Create and manage Development, Staging, and Production configurations.
- **Environment File Scanner:** Upload and scan `.env` files to identify potential security risks.
- **Security Vulnerability Detection:** Detect common issues such as missing required environment variables, weak JWT secrets, placeholder credentials, duplicate keys, and debug settings.
- **CORS Configuration Checks:** Identify potential risks in supported CORS-related environment settings.
- **Security Score:** Generate a security score out of 100 based on detected issues.
- **Vulnerability Management:** View detected vulnerabilities and manage their status.
- **Scan History:** Review previous security scan results.
- **Interactive Dashboard:** Monitor configurations, scan results, vulnerabilities, and security status.
- **Dark and Light Mode:** Switch between dashboard themes.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend user interface |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB | Database |
| Mongoose | MongoDB object modelling |
| Multer | Environment file uploads |
| dotenv | Environment variable parsing |
| JavaScript | Application development |
| CSS | Frontend styling |
| Git & GitHub | Version control |

## 🔍 Security Scanning

ConfigGuard provides two types of security scanning:

### 1. Configuration Scanning

Users can create and manage application configurations for different environments.

The scanner checks available configuration metadata and identifies issues such as:

- Missing required environment variables.
- Duplicate environment variable keys.
- Disabled or unset variables.
- Potential configuration weaknesses.

**Note:** Saved configurations store variable metadata rather than actual secret values. Therefore, this scan cannot verify the strength of the original secret values.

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

## 📊 Dashboard and Vulnerability Management

The ConfigGuard dashboard provides a centralized overview of application security.

Users can:

- View configuration statistics.
- Monitor security scores.
- Review detected vulnerabilities.
- Access previous scan results.
- Track vulnerability status.
- Manage different application environments.

## 🔐 Security Considerations

ConfigGuard is a project-level security monitoring tool intended to identify common configuration weaknesses.

- Scanning results are based on predefined security rules and heuristic checks.
- Findings should be reviewed before making security decisions.
- The scanner does not guarantee that an application is completely secure.
- Production deployment should include authentication, authorization, HTTPS, rate limiting, and appropriate CORS restrictions.
- Real production secrets should never be committed to GitHub.

## 🎯 Project Objective

The main objective of ConfigGuard is to help developers identify common environment configuration mistakes before they become security problems.

The project demonstrates how a MERN-stack application can combine configuration management, automated security checks, vulnerability tracking, and dashboard-based monitoring into one platform.

## 👨‍💻 Developer

**Shubham Tiwary**

GitHub Repository:  
https://github.com/shubham200529/ConfigGuard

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
│   ├── package.json
│   └── .env
│
├── .github/
│   └── workflows/
│
├── .gitignore
├── sample.env
└── README.md
```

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
```

Navigate into the project directory:

```bash
cd ConfigGuard
```

### 2. Backend Setup

Navigate to the server directory:

```bash
cd server
```

Install the dependencies:

```bash
npm install
```

Create a `.env` file inside the `server` directory and add:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
NODE_ENV=development
```

Replace `your_mongodb_connection_string` with your MongoDB connection string.

Start the backend server:

```bash
npm start
```

The backend will run at:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open a new terminal from the project root directory.

Navigate to the client directory:

```bash
cd client
```

Install the frontend dependencies:

```bash
npm install
```

Start the frontend development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

### 4. Run the Application

Make sure both the backend and frontend servers are running.

Open the frontend in your browser and start using ConfigGuard.

