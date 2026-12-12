# SkillExchange

SkillExchange is a web application where students can exchange skills, book tutoring sessions, and manage their credits.

## Technologies Used

- HTML, CSS and JavaScript
- Node.js and Express.js
- MySQL
- Railway

## Requirements

- Node.js
- npm
- MySQL Server

## How to Run the Project

### 1. Install dependencies

Open the project folder in VS Code and run:

```bash
npm install
```

### 2. Configure the database

Create a MySQL database called `skillexchange_db`.

Copy the `.env.example` file and rename the copy to `.env`.

Enter your MySQL connection details and password in the `.env` file.

### 3. Initialize the database

```bash
npm run seed
```

This creates the required database tables and adds sample data.

### 4. Start the application

```bash
npm start
```

Open the following address in your browser:

http://localhost:5000

## Main Features

- User registration and login
- Browse available tutors and skills
- View available tutoring sessions
- Book tutoring sessions
- View personal profile and credit balance
- View bookings and transaction history
- Receive 50 credits after registration

## Project Structure

- `Database/` - Backend and database configuration
- `frontend/` - HTML, CSS and JavaScript files
- `test/` - Application tests
- `package.json` - Project dependencies and commands
- `Dockerfile` - Deployment configuration

## Deployment

The application is deployed on Railway using Node.js and MySQL.

Live website:
https://skillexchange-deployment-production.up.railway.app/
