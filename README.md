# NANDVORA — Internal Company Management Portal (PRD v1.2)

Private internal operating portal for **NANDVORA**, built with **Next.js (App Router)**, **React**, **TypeScript**, and **Tailwind CSS**.

It combines the **Espresso & Caramel** design system (plus 3 additional Admin-controlled themes) with a structured **Moodle-style LMS Learning Centre**, role-based governance, a consolidated 2-tab **Approval Centre**, versioned hybrid documents, permanent `NVD-MONTH-YEAR-NAME` Employee IDs, and task tracking with dynamic `Overdue` labels.

> **Source of truth:** See [`plan2fixed.md`](./plan2fixed.md) (PRD v1.2) for finalized business rules and flows. The original baseline is [`NANDVORA_Complete_Website_Development_Plan_PRD_v1.1.docx`](./NANDVORA_Complete_Website_Development_Plan_PRD_v1.1.docx).

---

## Option 1: Run Locally From GitHub

### Prerequisites
- [Node.js](https://nodejs.org/) v18 or newer (`node -v`)
- [Git](https://git-scm.com/) (`git --version`)
- [VS Code](https://code.visualstudio.com/) (recommended)

### Steps
1. **Clone the repository**
   ```bash
   git clone https://github.com/meraj1103/nandvora-portal.git
   cd nandvora-portal
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open in your browser**
   ```
   http://localhost:3000
   ```

---

## Option 2: Collaborate Live Using VibeTogether

Use **VibeTogether** to inspect, edit, and review the project together in real time from anywhere (no same Wi-Fi needed when using a public `wss://` Cloudflare Tunnel invite link).

### Steps to Join a Live Session
1. Open **VS Code**.
2. Go to **Extensions** (`Ctrl + Shift + X` on Windows / `Cmd + Shift + X` on Mac).
3. Search for **VibeTogether** and click **Install**.
4. Open **VibeTogether** from the left sidebar.
5. Click **Join Session**.
6. Paste the active invite link shared on WhatsApp (format: `wss://<tunnel>.trycloudflare.com?token=<token>`).
7. Wait to connect—you'll be able to collaborate inside the shared workspace.

> **Note:** Invite links change each time the host restarts a VibeTogether session. Always use the latest link shared in the team group.

---

## Quick Demo Guide (What to Test)

This prototype persists changes in your browser's `localStorage`, so **each team member gets a separate sandbox** and can test freely without affecting others.

1. **Test Role Permissions (`RBAC`)**
   - Click **`View as:`** in the top bar and switch between `Founder`, `Management`, `Team Leader`, `Team Member`, and `Intern`.
   - Watch **Finance**, **Learning Centre**, **Employees**, **Approval Centre**, and **Admin & Audit** adapt automatically.
2. **Switch Company-Wide Theme**
   - Go to **Admin & Audit → Company-Wide Theme**.
   - Try **Espresso & Caramel** (Dark), **Warm Parchment** (Light), **Slate & Sage** (Dark), or **Ivory & Forest** (Light).
3. **Explore the LMS Learning Centre**
   - Open **Learning Centre → NANDVORA Foundations (`NVD-101`)**.
   - Test the collapsible **Course Index** and the 3 main tabs: **Course Details**, **Course Content** (reorder/add modules & resources, mark done), and **Assignments** (submit & evaluate).
   - Switch to **Founder** view to verify weekly-reports-only access per PRD v1.2.
4. **Approval Centre & Permanent Employee IDs**
   - Open **Approval Centre** (2 tabs: `Requests` & `All Approvals`; strictly `Pending`, `Approved`, `Rejected`).
   - Open **Employees** to create an account and see the auto-generated `NVD-MONTH-YEAR-NAME` ID (with `-01` duplicate suffix) and offboarding flow.
5. **Dynamic `Overdue` Task Labels**
   - Open **Tasks** and extend a past-deadline task. Notice the `Overdue` badge clears automatically without changing the task's underlying status.
6. **Hybrid Document Repository**
   - Open **Documents** to add either a **Portal Private** record or a **Google Drive Link**, view version history, and restore previous versions.
7. **Locked Future Module**
   - Open **Leave & Holiday** to see the intentional `"Locked for Now"` placeholder.

---

## Pre-Seeded Test Accounts

Use any account below on `/login` (any password works in prototype mode; `Inactive` accounts are blocked):

| Role | Name | Permanent Employee ID | Email | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Founder** | Omkar Deshmukh | `NVD-DEC-2026-OM` | `om@nandvora.internal` | Active |
| **Management** | Priya Joshi | `NVD-DEC-2026-PRIYA` | `priya@nandvora.internal` | Active |
| **Team Leader** | Anirudha Kulkarni | `NVD-DEC-2026-ANIRUDHA` | `anirudha@nandvora.internal` | Active |
| **Team Leader** | Meera Patil | `NVD-DEC-2026-MEERA` | `meera@nandvora.internal` | Active |
| **Team Member** | Rahul Shinde | `NVD-JAN-2027-RAHUL` | `rahul@nandvora.internal` | Active |
| **Team Member** | Om Gawade | `NVD-DEC-2026-OM-01` | `om.g@nandvora.internal` | Active |
| **Intern** | Tanvi More | `NVD-DEC-2026-TANVI` | `tanvi@nandvora.internal` | Active |
| **Intern** | Aditya Sawant | `NVD-DEC-2026-ADITYA` | `aditya@nandvora.internal` | Invited *(test `/activate`)* |

Reset all local changes anytime via **Admin & Audit → Reset Demo Data**.

---

## Troubleshooting

- **`__webpack_modules__[moduleId] is not a function`**
  Stop `npm run dev` (`Ctrl + C`), delete the `.next` folder, and run `npm run dev` again, then hard-refresh (`Ctrl + Shift + R`).
  - Windows PowerShell:
    ```powershell
    Remove-Item -Recurse -Force .next
    npm run dev
    ```
  - macOS / Linux:
    ```bash
    rm -rf .next && npm run dev
    ```
- **Theme or styles didn't update**
  Hard-refresh the browser with `Ctrl + Shift + R` (`Cmd + Shift + R` on Mac).
- **Can't connect to VibeTogether**
  Make sure you're using a public `wss://...trycloudflare.com?token=...` link from the host (a `ws://10.x.x.x` or `ws://192.168.x.x` link only works on the same Wi-Fi).

---

## Project Structure

```text
src/
├── app/              # Next.js App Router pages (Auth, Dashboard, Learning, Approvals, Admin, etc.)
├── components/       # PortalShell, PageHeader, Badges
├── context/          # PortalContext (client state, theme switcher, localStorage persistence)
└── lib/              # types.ts, rbac.ts, utils.ts, seed.ts
```

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start local development server on `http://localhost:3000` |
| `npm run build` | Build production bundle (stop `npm run dev` first) |
| `npm run start` | Run the production build locally |
| `npx tsc --noEmit` | Run TypeScript type check |
