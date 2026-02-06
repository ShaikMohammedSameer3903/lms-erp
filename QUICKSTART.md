# LMS + ERP System - Quick Start Guide

## 🚀 Getting Started

### Prerequisites
- Docker Desktop (with WSL2 backend on Windows)
- Node.js 18+ (for frontend development only)
- Java 17+ (for backend development only)

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd lms-erp
   ```

2. **Start the application** (Docker Compose)
   ```bash
   # From the lms-erp-api directory
   cd lms-erp-api
   docker compose up -d --build
   ```

3. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8080
   - MySQL Admin (if enabled): http://localhost:8082 (phpMyAdmin)

## 🔑 Default Login Credentials

### Admin Account
- **Email:** admin@lms.local  
  **Password:** password123  
  **Role:** ADMIN (Full access)

### Faculty Account
- **Email:** faculty@lms.local  
  **Password:** password123  
  **Role:** FACULTY (Course management, grading)

### Student Account
- **Email:** student@lms.local  
  **Password:** password123  
  **Role:** STUDENT (Course enrollment, submissions)

## 🛠 Common Commands

### Docker Commands
```bash
# Start all services
cd lms-erp-api
docker compose up -d

# Rebuild and restart a specific service
docker compose up -d --build backend

# View logs
docker compose logs -f backend

# Stop all services
docker compose down

# Reset everything (delete volumes)
docker compose down -v
```

### Development Commands
```bash
# Install frontend dependencies
cd lms-erp-frontend
npm install

# Run frontend in development mode
npm run dev

# Build frontend for production
npm run build

# Run backend with Maven (development)
cd lms-erp-api
./mvnw spring-boot:run
```

## 🔧 Troubleshooting

### Docker Issues
1. **Docker fails to start with 500 error**
   - Restart Docker Desktop
   - Run in PowerShell (Admin): `wsl --shutdown`
   - Try building again

2. **Port conflicts**
   - Check if ports 3000 (frontend), 8080 (backend), 3306 (MySQL) are free
   - Or update ports in `docker-compose.yml`

### Login Issues
- If you get "Invalid credentials", reset passwords:
  ```sql
  -- Run in MySQL
  UPDATE users SET password = '$2a$10$XptfskLsT1l/bRTLRiiCgejHqKNGfgNshoPfgpEbbq5XFFsIEEJKK';
  -- All passwords will be: password123
  ```

## 📂 Project Structure
```
lms-erp/
├── lms-erp-api/         # Backend (Spring Boot)
├── lms-erp-frontend/    # Frontend (React)
├── lms-erp-core/        # Shared domain models
├── lms-erp-security/    # Auth & security
└── docker-compose.yml   # Docker setup
```

## 📞 Support
For issues, please check the GitHub repository or contact the development team.

---
*Last updated: February 2026*
