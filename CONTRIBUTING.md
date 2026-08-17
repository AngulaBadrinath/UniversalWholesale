# Contributing to Universal Wholesale

Thank you for participating in the development of **Universal Wholesale**! This document provides guidelines for environment setup, coding conventions, branch management, and pull requests.

---

## 🛠️ Local Setup & Workflow

1. **Fork & Clone**:
   ```bash
   git clone https://github.com/AngulaBadrinath/UniversalWholesale.git
   cd UniversalWholesale-Demo
   ```
2. **Install Dependencies**:
   ```bash
   cd client && pnpm install
   cd ../server && pnpm install
   ```
3. **Branch Convention**:
   - Feature branches: `feat/feature-name`
   - Bug fix branches: `fix/bug-description`
   - Documentation: `docs/document-name`

---

## 📝 Commit Message Convention

Commits follow the standard [Conventional Commits](https://www.conventionalcommits.org/) specification:

- `feat(...)`: New feature or capability
- `fix(...)`: Bug fix or patch
- `docs(...)`: Documentation updates
- `style(...)`: Formatting or CSS styling tweak
- `refactor(...)`: Code refactoring without functionality changes
- `test(...)`: Adding or updating test cases

---

## 📐 Coding Conventions

1. **Frontend**:
   - Use React 19 functional components with hooks.
   - Use design tokens defined in `client/src/styles/globals/variables.css`.
   - All network calls must pass through `apiClient` in `client/src/services/api/axios.js`.
   - Service endpoint definitions must NOT hardcode `/api` or `localhost`.

2. **Backend**:
   - Maintain clean Controller-Service-Model separation in Express.
   - All REST routes must be mounted under `/api` in `server/src/app.js`.
   - Never remove `next(error)` error forwarders from controller catch blocks.
