# OFFLINE HEALTH
> **Healthcare Access, Even Without Internet.**

An offline-first digital healthcare assistance platform tailored for community health workers (ASHAs), Auxiliary Nurse Midwives (ANMs), and rural healthcare volunteers in India.

The application operates 100% offline in villages and remote locations with zero cellular connectivity, utilizing IndexedDB (Dexie.js) for local persistence and automatically synchronizing records with a centralized MongoDB cloud backend when an internet connection becomes available.

---

## 🌟 Core Modules & Clinical Capabilities

1. **Patient Management (`/patients`)**: Digital registration, demographic directory, ABHA ID linkage, village/hamlet filters, and clinical risk stratification.
2. **Health Assessments & Screening (`/assessments`)**: Vital signs recording (BP, Pulse, SpO2, RBS, Temperature), BMI calculation, and real-time clinical warning indicators.
3. **Maternal Healthcare & Antenatal Care (`/maternal`)**:
   - Naegele's rule Expected Date of Delivery (EDD) computation (`LMP + 280 days`).
   - Gestational age, week-by-week tracking, and trimester stratification.
   - High-Risk Pregnancy (HRP) triaging (Severe Anemia, Gestational HTN, Preeclampsia, Scarred Uterus).
   - National Health Mission (NHM) standard 4-visit ANC schedule generator.
   - MCP Mother & Child Protection Card, delivery logging, and automatic PNC home visit scheduling.
4. **Child Healthcare & Universal Immunization (`/child`)**:
   - Universal Immunization Programme (UIP India) 22-milestone schedule generation from child DOB.
   - WHO & IAP growth standards with MUAC malnutrition classification (Severe Acute Malnutrition [SAM] and Moderate Acute Malnutrition [MAM]).
   - Low Birth Weight (LBW / VLBW) and preterm gestational classification.
   - Mamta Card (RCH) with 1-click Anganwadi and NRC referral links.
5. **Chronic Disease Monitoring (`/chronic`)**:
   - Non-Communicable Disease (NCD) surveillance for Hypertension and Type 2 Diabetes Mellitus.
   - Blood pressure and glycemic target control classification.
   - Medication adherence and treatment defaulter tracking.
   - Red-flag complication screening (Stroke FAST, Acute Coronary Syndrome, Diabetic Foot Ulcers).
   - Digital Disease Passport.
6. **Emergency Referral Management (`/referrals`)**:
   - Triage levels: Emergency (Immediate Life-Threat), Urgent (24–48h), and Routine.
   - Destination facility directory: Sub-Centre, PHC, CHC, Taluka Hospital, and District Hospital.
   - 108 Emergency Ambulance dispatch logs and escort tracking.
   - Receiving Hospital Medical Officer clinical triage review and feedback loop.
   - Official printable NHM Clinical Referral Slip.
7. **Follow-up & Field Schedule Coordinator (`/follow-ups`)**:
   - Daily village route planner and visit checklist for ASHA workers.
   - Automated overdue visit detection and priority alerts.
   - 1-click status completion toggling and rescheduling with audit history.
8. **Reports & Analytics Centre (`/reports`)**:
   - Monthly Village Health & Nutrition Day (VHND) community roll-ups.
   - Maternal indicators, immunization coverage rates, and NCD control statistics.
   - Standard RFC-4180 CSV spreadsheet export and printable PDF views.
9. **AI Healthcare Assistant (`/assistant`)**:
   - Multilingual offline clinical decision support and patient education in English, Kannada, and Hindi.
10. **Synchronization Centre (`/sync`)**:
    - Real-time online/offline network detection.
    - Local IndexedDB sync queue with idempotency keys and audit trail.
    - Two-way push/pull synchronization to the Node.js/MongoDB backend.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, JavaScript, Tailwind CSS, Lucide React
- **Offline Storage**: Progressive Web Application (PWA), Service Worker, IndexedDB via Dexie.js
- **Backend**: Node.js, Express.js, REST APIs, JSON Web Tokens (JWT), Helmet, CORS
- **Database**: MongoDB, Mongoose ODM

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [MongoDB Community Server](https://www.mongodb.com/try/download/community) running locally on port 27017 (optional for offline testing, required for cloud sync)
- [Git](https://git-scm.com/)

### 1. Clone the Repository
```bash
git clone https://github.com/YOUR_USERNAME/offline-health.git
cd offline-health
```

### 2. Install Dependencies
```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

### 3. Run the Development Servers

#### Option A: Running from VS Code
1. Open the project in VS Code: `code .`
2. Press **`Ctrl + Shift + B`** and choose **`Start Full Application (Frontend + Backend)`**.

#### Option B: Running from Terminals
Open two terminal windows:

- **Terminal 1 (Frontend)**:
  ```bash
  npm run dev
  ```
  App opens at `http://localhost:5173`.

- **Terminal 2 (Backend)**:
  ```bash
  cd backend
  npm run dev
  ```
  API server runs at `http://localhost:5000`.

---

## 🤝 Contributing & Collaborating

We welcome contributions to make community healthcare tools accessible to every rural health worker!

### Branching Workflow
1. Fork or clone the repository.
2. Create a feature branch:
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. Test your changes thoroughly:
   ```bash
   npm run build
   ```
4. Commit your changes:
   ```bash
   git commit -m "feat: add your feature description"
   ```
5. Push to your branch:
   ```bash
   git push origin feature/your-feature-name
   ```
6. Open a **Pull Request (PR)** on GitHub with a description of your improvements.

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).
