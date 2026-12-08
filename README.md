# 🇮🇳 JanSahayak — Intelligent Civic Complaint Management System

<p align="center">
  <strong>Building smarter, more responsive communities through technology.</strong>
</p>

<p align="center">
  A full-stack civic issue management platform designed to help citizens report local problems and enable administrators to manage, prioritize, and resolve complaints efficiently.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Status-In%20Development-orange?style=for-the-badge" alt="Project Status">
  <img src="https://img.shields.io/badge/Frontend-React%20%7C%20TypeScript-blue?style=for-the-badge" alt="Frontend">
  <img src="https://img.shields.io/badge/Backend-Node.js%20%7C%20Express-green?style=for-the-badge" alt="Backend">
  <img src="https://img.shields.io/badge/Database-MongoDB-darkgreen?style=for-the-badge" alt="Database">
  <p align="center"> https://jansahayak-client.vercel.app/ </p>
</p>

---

## 📌 Overview

JanSahayak is an intelligent civic complaint management system that aims to bridge the gap between citizens experiencing local infrastructure problems and the authorities responsible for resolving them.

From potholes and damaged roads to water supply disruptions, drainage problems, and waste management issues, citizens need a reliable way to report problems and track their resolution.

Traditional complaint management systems can struggle with duplicate reports, incorrect categorization, inefficient prioritization, and recurring civic issues.

**JanSahayak aims to address these challenges by combining full-stack web development, intelligent complaint processing, algorithmic prioritization, and data-driven analytics.**

The platform is being developed incrementally, beginning with core complaint management functionality and progressing toward intelligent processing and production-ready engineering.

## 🎯 Objectives

- Provide citizens with a centralized platform for reporting civic issues.
- Enable transparent complaint tracking and status updates.
- Streamline complaint assignment to the appropriate departments.
- Identify potentially duplicate complaints.
- Prioritize complaints using transparent, configurable criteria.
- Identify recurring civic problems through location-based analytics.
- Help administrators make better-informed decisions using complaint data.

## ✨ Key Features

### 👤 Citizen Portal
- User registration and authentication.
- Submit civic complaints with descriptions and relevant details.
- Categorize complaints by type.
- Track complaint status and progress.
- View complaint history.

### 🛠️ Administrative Dashboard
- View and manage submitted complaints.
- Assign complaints to relevant departments.
- Update complaint status.
- Monitor complaint statistics and resolution trends.
- Analyze complaints by category and location.

### 🧠 Intelligent Complaint Processing
*Planned functionality*

- **Automatic Categorization:** Classify complaint descriptions using Natural Language Processing (NLP).
- **Duplicate Detection:** Identify potentially overlapping complaints using text similarity and, where available, location information.
- **Severity Scoring:** Estimate complaint severity using configurable criteria.
- **Department Recommendations:** Suggest the most appropriate department based on complaint characteristics.
- **Priority Ranking:** Rank complaints using severity, waiting time, and the number of affected citizens.

### 📊 Civic Analytics
*Planned functionality*

- Category-wise complaint distribution.
- Location-wise complaint analysis.
- Complaint resolution statistics.
- Identification of recurring civic problems.
- Detection of clusters of unresolved complaints.
- Interactive dashboards for understanding complaint trends.

### 🔐 Security and Reliability
*Planned functionality*

- Role-based access control.
- Secure authentication and authorization.
- Input validation and centralized error handling.
- API rate limiting.
- Audit logging for administrative actions.
- Automated testing and containerization.

---

## 🏗️ System Architecture

JanSahayak is designed around a modular architecture that separates the frontend, backend, database, and intelligent processing components.

```text
                    ┌─────────────────────────┐
                    │       Web Client        │
                    │     React + TypeScript  │
                    └────────────┬────────────┘
                                 │
                                 │ HTTP / REST API
                                 ▼
                    ┌─────────────────────────┐
                    │      Express Server     │
                    │                         │
                    │  Authentication         │
                    │  Complaint Management   │
                    │  Department Assignment  │
                    │  Prioritization Logic   │
                    └──────┬───────────┬──────┘
                           │           │
                           ▼           ▼
                ┌──────────────┐  ┌────────────────┐
                │   MongoDB    │  │  Python NLP    │
                │              │  │  Service       │
                │ Users        │  │                │
                │ Complaints   │  │ Classification │
                │ Departments  │  │ Similarity     │
                └──────────────┘  └────────────────┘
```

*Note: The Python NLP service is a planned architectural component and may be introduced when intelligent processing is implemented.*

## 🧰 Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, TypeScript |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Authentication | JWT, role-based access control |
| AI / NLP | Python, scikit-learn |
| Data Visualization | Recharts |
| API Testing | Postman |
| Version Control | Git, GitHub |
| Testing | Vitest or Jest, Supertest |
| Containerization | Docker |
| Deployment | Cloud hosting |

## 🗺️ Development Roadmap

JanSahayak is being developed in four phases.

### Phase 1 — Core Platform
- [ ] User registration and authentication.
- [ ] Administrator authentication and authorization.
- [ ] Complaint creation and tracking.
- [ ] Complaint category management.
- [ ] Department-based assignment.
- [ ] Complaint status management.
- [ ] MongoDB integration.
- [ ] Citizen and administrator dashboards.

### Phase 2 — Intelligent Processing
- [ ] NLP-based complaint categorization.
- [ ] Duplicate complaint detection.
- [ ] Complaint severity scoring.
- [ ] Department assignment recommendations.
- [ ] Priority ranking based on severity, age, and affected users.

### Phase 3 — Algorithmic Intelligence
- [ ] Develop a transparent complaint-prioritization algorithm.
- [ ] Compare alternative prioritization strategies.
- [ ] Detect clusters of unresolved complaints.
- [ ] Identify locations with recurring civic issues.
- [ ] Implement category-wise and location-wise analytics.
- [ ] Evaluate algorithm performance using appropriate metrics.

### Phase 4 — Production Engineering
- [ ] Implement role-based access control.
- [ ] Add audit logs.
- [ ] Introduce API rate limiting.
- [ ] Write automated tests.
- [ ] Containerize the application using Docker.
- [ ] Conduct performance testing.
- [ ] Deploy the application.
- [ ] Add application monitoring and documentation.

## ⚙️ Getting Started

Follow these instructions to run the project locally.

### Prerequisites

Make sure the following are installed:

- [Node.js](https://nodejs.org/)
- npm
- [MongoDB](https://www.mongodb.com/)
- [Git](https://git-scm.com/)

A local MongoDB instance or a MongoDB Atlas connection can be used.

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd JanSahayak
```

Replace `<YOUR_GITHUB_REPOSITORY_URL>` with your repository's actual URL.

### 2. Install Dependencies

Install the dependencies in the backend and frontend directories.

```bash
cd backend
npm install
```

Then, if your frontend is in a separate directory:

```bash
cd ../frontend
npm install
```

*Adjust the directory names and commands to match your actual repository structure.*

### 3. Configure Environment Variables

Create a `.env` file in the backend directory.

Example:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
NODE_ENV=development
```

Configure the variables according to your implementation.

**Security note:** Never commit your `.env` file, database credentials, or JWT secrets to GitHub. Add `.env` to `.gitignore` and provide a sanitized `.env.example` file for other developers.

### 4. Start the Backend

From the backend directory, run the appropriate development script:

```bash
npm run dev
```

If your project does not yet define a `dev` script, configure one in `package.json` before running this command.

### 5. Start the Frontend

Open a separate terminal:

```bash
cd frontend
npm run dev
```

Open the local URL printed by the frontend development server.

*These instructions are a starting template. Update them to reflect the scripts, directory structure, and environment variables actually present in your repository.*

---

## 🧮 Complaint Prioritization

One of the core goals of JanSahayak is to develop a transparent approach to complaint prioritization.

Instead of relying exclusively on manually assigned priorities, the system will evaluate relevant factors such as:

- Severity of the reported issue.
- Time elapsed since submission.
- Number of people potentially affected.
- Recurrence of the issue.
- Current complaint status.

A future version may use a weighted scoring model:

\[
P = w_sS + w_aA + w_iI + w_rR
\]

Where:

- \(P\) = Overall priority score.
- \(S\) = Normalized severity score.
- \(A\) = Normalized complaint age score.
- \(I\) = Normalized impact score.
- \(R\) = Normalized recurrence score.
- \(w_s, w_a, w_i, w_r\) = Configurable weights.

The weights will be selected and evaluated during implementation rather than assumed to be optimal in advance.

This approach is intended to make prioritization more consistent and explainable.

## 🧪 Testing Strategy

Testing will be introduced throughout development to improve reliability.

Planned areas include:

- Authentication and authorization tests.
- Complaint creation and validation tests.
- Complaint status transition tests.
- Department assignment tests.
- API error-handling tests.
- Duplicate-detection evaluation.
- NLP classification evaluation.
- API response-time and load testing.

## 🔮 Future Enhancements

Potential extensions include:

- Interactive maps showing complaint hotspots.
- Image attachments for civic complaints.
- Multilingual complaint submission.
- Citizen notifications for status changes.
- Improved detection of duplicate reports using semantic similarity.
- Department performance analytics.
- Explainable recommendations for complaint prioritization.

These enhancements will be considered as the core platform matures.

## 🤝 Contributing

Contributions, suggestions, and constructive feedback are welcome.

To contribute:

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Test the changes.
5. Submit a pull request with a clear description.

Please open an issue to discuss major changes before starting work on them.

## 👩‍💻 Author

**Amrita Sahu**

B.Tech — Computer Science and Engineering | Cyber Security

GitHub: [Your GitHub Profile](<YOUR_GITHUB_PROFILE_URL>)

## 📄 License

This project is intended for educational and portfolio purposes during development.

A license will be added when the project is ready for public distribution. Until then, all rights are reserved by the author unless otherwise stated.

---

<p align="center">
  <strong>JanSahayak — Technology for more responsive communities.</strong>
  <br>
  <em>Report problems. Prioritize intelligently. Build better communities.</em>
</p>
