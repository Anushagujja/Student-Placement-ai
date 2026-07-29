# Student Placement Prediction AI

A production-quality, full-stack web application that predicts student placement opportunities using Machine Learning classifiers (Logistic Regression, Random Forests, Gradient Boosters, etc.) and provides personalized career suggestions, resume ATS scores, circular preparation readiness meters, and custom 90-day learning roadmaps powered by Gemini AI.

---

## Technical Stack

### Frontend
- **Framework**: React (Vite-based)
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Visualization**: Chart.js / React-Chartjs-2
- **Routing**: React Router DOM (with route guard checkpoints)

### Backend
- **Core**: Python Flask
- **Database**: SQLite (SQLAlchemy ORM)
- **Security**: JWT Authentication, Password Hashing (Bcrypt), input sanitization
- **Utilities**: ReportLab (PDF Report Generator), SMTP service (Email Report attachment)

### Machine Learning
- **Libraries**: Scikit-Learn, Pandas, NumPy, Joblib
- **Explainable AI**: Perturbation-based attribution calculations (local SHAP attribution waterfalls)

---

## Folder Structure

```
student-placement-prediction/
│
├── backend/
│   ├── app.py                  # Flask configuration and database seeding
│   ├── models.py               # Database tables definition (SQLAlchemy)
│   ├── requirements.txt        # Python backend dependencies
│   │
│   ├── ml/
│   │   ├── dataset_generator.py # Synthetic data generation
│   │   ├── train.py            # Train & select best classification model
│   │   ├── predict.py          # ML inference & SHAP explanations
│   │   └── best_model.joblib   # Serialized model package (generated)
│   │
│   ├── routes/                 # Flask blueprint routes
│   │   ├── auth.py             # User authorization (JWT token triggers)
│   │   ├── student.py          # Profiles, readiness scores, leaderboard
│   │   ├── predict.py          # Evaluations, PDF reports, bulk uploads
│   │   ├── advisor.py          # Gemini Career roadmaps & Skill gaps
│   │   └── resume.py           # ATS PDF parsing and scoring (PyPDF)
│   │
│   └── utils/
│       ├── pdf_generator.py    # ReportLab PDF construction
│       ├── email_sender.py     # SMTP dispatcher (with mocks)
│       └── gemini_client.py    # Gemini API wrapper with pre-defined fallbacks
│
└── frontend/
    ├── package.json            # NPM packages and configs
    ├── index.html              # Core HTML sheet linking Poppins font
    ├── src/
    │   ├── main.jsx            # DOM mounting
    │   ├── App.jsx             # React routing setup
    │   ├── index.css           # Global Tailwind stylesheet
    │   ├── components/         # Reusable widgets (Gauge, Circle indicators, Chat)
    │   ├── context/            # AuthContext session states
    │   ├── pages/              # Dashboards, Profile, prediction sheets, history
    │   └── utils/              # API Axios instance configuration
```

---

## Setup & Running Instructions

### 1. Backend Setup
1. Open a terminal and navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Install the required Python packages:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the ML pipeline to generate the dataset, train, select, and save the best model:
   ```bash
   python ml/train.py
   ```
4. Start the Flask API server:
   ```bash
   python app.py
   ```
   The backend will run on `http://localhost:5000`.

### 2. Frontend Setup
1. Open a second terminal window and navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install npm packages:
   ```bash
   npm install --legacy-peer-deps
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   The frontend will run on `http://localhost:5173`.

---

## Sample Accounts for Verification

The database automatically seeds two realistic accounts upon startup:

### 1. Student Account
- **Email**: `student@placement.ai`
- **Password**: `StudentPassword123`
- **Use Case**: View pre-filled profile details, execute placement predictions, analyze uploaded resumes, track active 90-day checklists, and chat with the voice-enabled AI mentor.

### 2. Admin Account
- **Email**: `admin@placement.ai`
- **Password**: `AdminPassword123`
- **Use Case**: Manage students, check aggregate department analytics, add new courses/company criteria, and perform bulk CSV uploads to predict scores.
