
# ReDine – Food Donation Platform

ReDine is a web-based food donation platform designed to reduce food wastage by connecting food donors with people in need.

The platform enables donors to share surplus food and allows receivers to discover and request available donations.

## Objectives

- Reduce food wastage.
- Connect food donors with people in need.
- Make surplus food donation easier and more accessible.
- Support community welfare and sustainable food distribution.

## Key Features

- Donor and receiver registration and login.
- Firebase authentication.
- Food donation creation and management.
- Food requests.
- Location and map integration.
- Food image uploads.
- Donation expiry management.
- Notifications.
- Smart food matching and recommendations.

## Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- CSS

### Backend
- Python
- FastAPI
- SQLAlchemy
- MySQL

### Authentication
- Firebase Authentication

## Project Structure

```text
ReDine/
├── assets/
├── backend/
│   ├── app/
│   │   ├── routers/
│   │   └── utils/
│   ├── requirements.txt
│   └── uploads/
├── database/
├── docs/
├── frontend/
│   ├── public/
│   └── src/
└── README.md
```

## Running Locally

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ReDine
```

### 2. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

### 3. Start the backend

Open another terminal:

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### 4. Configure environment variables

Configure the required database credentials, Firebase credentials, and other application settings using local environment files.

Never commit secret credentials or private configuration files.

## Project Vision

ReDine aims to build a more sustainable community by making surplus food available to people who need it.

## License

All rights reserved. Contact the project contributors for permission to reuse this project.
