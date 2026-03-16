# Tech Interview – Technical Assessments

## 📌 Purpose

This repository is used to host **technical assessments for engineering interviews**.

It contains **sample projects and exercises** designed to evaluate a candidate’s:

* Problem-solving skills 🧠
* Code quality and structure 🧩
* Familiarity with modern development practices 🛠️
* Ability to follow instructions and work independently 🎯

This repository is **not** connected to any production systems or internal company repositories.

---

## 🧪 How This Repository Is Used

* A **base sample project** lives on the default branch.
* Each candidate is assigned **their own branch** for the assessment.
* Candidates make code changes **only within their assigned branch**.
* Reviewers evaluate the submitted work by comparing it against the base project.

No pull requests are required unless explicitly requested.

---

## 🔐 Security & Isolation

* This repository **does not contain**:

  * Proprietary code
  * Internal libraries
  * Business logic
  * Credentials or secrets
* All content is **standalone and intentionally isolated** from internal systems.

This ensures:

* Candidate safety
* Intellectual property protection
* Clean separation from production codebases

---

## 📂 Repository Structure (Example)

```
/
├─ README.md          # This document
├─ instructions/      # Assessment instructions
├─ frontend/          # Starter code or base project
├─ backend/           # Starter code or base project
└─ docs/              # Optional documentation or guidelines
```

The structure may evolve depending on the role or assessment type.

---

## 🚀 Local Development

This repo is a **React + Node.js monorepo** with separate `frontend` and `backend` packages.

### Prerequisites

* Node.js 18+
* npm 9+

### Install dependencies

```bash
npm install --workspaces
```

### Run the app

```bash
npm run dev --workspaces
```

* Frontend: http://localhost:5173
* Backend GraphQL: http://localhost:4000/graphql

### Environment variables

The frontend can point to a custom GraphQL URL:

```
VITE_GRAPHQL_URL=http://localhost:4000/graphql
```

---

## 📋 Guidelines for Candidates

* Work only on your assigned branch
* Do not add external dependencies unless explicitly allowed
* Focus on **clarity, maintainability, and correctness**
* Assumptions should be documented where appropriate
