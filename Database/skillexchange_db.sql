-- Users Table (e.g., Paul Alberti account)
CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    account_number VARCHAR(50) UNIQUE NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL, -- Added missing comma here
    password_hash VARCHAR(255),
    date_of_birth DATE NULL,
    current_balance DECIMAL(10, 2) DEFAULT 0.00
);

-- Skills Table (Math, Physics, Computer Science, etc.)
CREATE TABLE IF NOT EXISTS skills (
	skill_id INT AUTO_INCREMENT PRIMARY KEY,
    skill_name VARCHAR(100) NOT NULL,
    category_type VARCHAR(50),
    UNIQUE (skill_name)
); 

-- Sessions Table (Powers the Planning Calendar)
CREATE TABLE IF NOT EXISTS sessions (
	session_id INT AUTO_INCREMENT PRIMARY KEY,
    tutor_id INT,
    student_id INT,
    skill_id INT,
    start_time DATETIME NOT NULL,
    end_time DATETIME NOT NULL,
    topic VARCHAR(500),
    study_year VARCHAR(60),
    UNIQUE (tutor_id, start_time),
    status ENUM('available','booked','completed','cancelled') DEFAULT 'available',
    FOREIGN KEY (tutor_id) REFERENCES users(user_id),
    FOREIGN KEY (student_id) REFERENCES users(user_id),
    FOREIGN KEY (skill_id) REFERENCES skills(skill_id)
);

-- Transactions Table (Powers the Account Statement Ledger)
CREATE TABLE IF NOT EXISTS transactions (
    transaction_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    transaction_date DATE NOT NULL,
    category ENUM('Tutoring', 'Learning', 'Fees', 'Penalty', 'Refund', 'Referral bonus') NOT NULL,
    description VARCHAR(255),
    amount DECIMAL(10, 2) NOT NULL,
    balance_after DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);
CREATE TABLE IF NOT EXISTS auth_sessions (token_hash CHAR(64) PRIMARY KEY, user_id INT NOT NULL, expires_at DATETIME NOT NULL, FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE);
CREATE TABLE IF NOT EXISTS tutor_skills (tutor_id INT NOT NULL, skill_id INT NOT NULL, description VARCHAR(500), PRIMARY KEY(tutor_id,skill_id), FOREIGN KEY(tutor_id) REFERENCES users(user_id), FOREIGN KEY(skill_id) REFERENCES skills(skill_id));
