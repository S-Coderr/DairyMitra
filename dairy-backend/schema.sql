-- ============================================================
-- DAIRY MANAGEMENT SYSTEM - SCHEMA + SEED DATA
-- Run this in MySQL before starting the application
-- ============================================================

CREATE DATABASE IF NOT EXISTS dairy_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE dairy_db;

-- ─────────────────────────────────────────────────────────────
-- 1. SUPER ADMINS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS super_admins (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    phone      VARCHAR(15) UNIQUE,
    email      VARCHAR(150) UNIQUE,
    password   VARCHAR(255) NOT NULL,
    security_question VARCHAR(255) NOT NULL,
    security_answer   VARCHAR(255) NOT NULL,
    is_active  BOOLEAN DEFAULT TRUE
);

-- Default super admin: email=admin@dairy.com / password=Admin@123
-- Password is BCrypt of "Admin@123"
INSERT IGNORE INTO super_admins (name, phone, email, password, security_question, security_answer) VALUES
('Super Admin', '9999999999', 'admin@dairy.com',
 '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBaIZ0uDgyuPCm',
 'What is your favorite color?', 'blue');

-- ─────────────────────────────────────────────────────────────
-- 2. DAIRY COMPANIES
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS dairy_companies (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(200) NOT NULL UNIQUE,
    is_active   BOOLEAN DEFAULT TRUE,
    created_by  INT,
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES super_admins(id)
);

-- ─────────────────────────────────────────────────────────────
-- 3. COMPANY CITIES
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS company_cities (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    company_id  INT NOT NULL,
    state       VARCHAR(100),
    city        VARCHAR(100) NOT NULL,
    is_active   BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (company_id) REFERENCES dairy_companies(id)
);

-- ─────────────────────────────────────────────────────────────
-- 4. COMPANY SUBSCRIPTIONS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS company_subscriptions (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    company_id      INT NOT NULL,
    start_date      DATE NOT NULL,
    end_date        DATE NOT NULL,
    amount          DECIMAL(10,2) NOT NULL,
    payment_mode    VARCHAR(50),
    transaction_ref VARCHAR(200),
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES dairy_companies(id)
);

-- ─────────────────────────────────────────────────────────────
-- 5. TEMP REGISTRATIONS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS temp_registrations (
    id                INT AUTO_INCREMENT PRIMARY KEY,
    name              VARCHAR(100) NOT NULL,
    email             VARCHAR(150),
    phone             VARCHAR(15),
    password          VARCHAR(255) NOT NULL,
    security_question VARCHAR(255) NOT NULL,
    security_answer   VARCHAR(255) NOT NULL,
    user_type         ENUM('farmer','dairy_owner','dairy_company_admin') NOT NULL,
    company_id        INT,
    city              VARCHAR(100),
    state             VARCHAR(100),
    dairy_name        VARCHAR(200),
    dairy_city        VARCHAR(100),
    cattle_details    TEXT,
    owner_id          INT,
    status            ENUM('pending','approved','rejected') DEFAULT 'pending',
    rejection_reason  TEXT,
    registered_at     DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES dairy_companies(id)
);

-- ─────────────────────────────────────────────────────────────
-- 6. DAIRY COMPANY ADMINS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS dairy_company_admins (
    id                INT AUTO_INCREMENT PRIMARY KEY,
    admin_code        VARCHAR(20) UNIQUE,
    name              VARCHAR(100) NOT NULL,
    email             VARCHAR(150),
    phone             VARCHAR(15),
    password          VARCHAR(255) NOT NULL,
    security_question VARCHAR(255),
    security_answer   VARCHAR(255),
    company_id        INT NOT NULL,
    state             VARCHAR(100),
    city              VARCHAR(100),
    is_active         BOOLEAN DEFAULT TRUE,
    approved_by       INT,
    approved_at       DATETIME,
    created_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES dairy_companies(id),
    FOREIGN KEY (approved_by) REFERENCES super_admins(id),
    INDEX idx_email (email),
    INDEX idx_phone (phone)
);

-- ─────────────────────────────────────────────────────────────
-- 7. DAIRY OWNERS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS dairy_owners (
    id                INT AUTO_INCREMENT PRIMARY KEY,
    owner_code        VARCHAR(20) UNIQUE,
    name              VARCHAR(100) NOT NULL,
    email             VARCHAR(150),
    phone             VARCHAR(15),
    password          VARCHAR(255) NOT NULL,
    security_question VARCHAR(255),
    security_answer   VARCHAR(255),
    company_id        INT NOT NULL,
    admin_id          INT NOT NULL,
    dairy_name        VARCHAR(200),
    city              VARCHAR(100),
    location          TEXT,
    is_active         BOOLEAN DEFAULT TRUE,
    approved_by       INT,
    approved_at       DATETIME,
    created_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES dairy_companies(id),
    FOREIGN KEY (admin_id) REFERENCES dairy_company_admins(id),
    FOREIGN KEY (approved_by) REFERENCES dairy_company_admins(id),
    INDEX idx_email (email),
    INDEX idx_phone (phone)
);

-- ─────────────────────────────────────────────────────────────
-- 8. FARMERS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS farmers (
    id                INT AUTO_INCREMENT PRIMARY KEY,
    farmer_code       VARCHAR(20) UNIQUE,
    name              VARCHAR(100) NOT NULL,
    email             VARCHAR(150),
    phone             VARCHAR(15),
    password          VARCHAR(255) NOT NULL,
    security_question VARCHAR(255),
    security_answer   VARCHAR(255),
    company_id        INT NOT NULL,
    admin_id          INT NOT NULL,
    owner_id          INT NOT NULL,
    city              VARCHAR(100),
    has_cow           BOOLEAN DEFAULT FALSE,
    cow_count         INT DEFAULT 0,
    has_buffalo       BOOLEAN DEFAULT FALSE,
    buffalo_count     INT DEFAULT 0,
    is_active         BOOLEAN DEFAULT TRUE,
    approved_by       INT,
    approved_at       DATETIME,
    created_at        DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES dairy_companies(id),
    FOREIGN KEY (admin_id)   REFERENCES dairy_company_admins(id),
    FOREIGN KEY (owner_id)   REFERENCES dairy_owners(id),
    FOREIGN KEY (approved_by) REFERENCES dairy_owners(id),
    INDEX idx_email (email),
    INDEX idx_phone (phone)
);

-- ─────────────────────────────────────────────────────────────
-- 9. MILK PRICES
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS milk_prices (
    id                  INT AUTO_INCREMENT PRIMARY KEY,
    company_id          INT NOT NULL,
    cattle_type         ENUM('cow','buffalo') NOT NULL,
    fat_price_per_kg    DECIMAL(8,2) NOT NULL,
    snf_price_per_kg    DECIMAL(8,2) NOT NULL,
    effective_from      DATETIME NOT NULL,
    effective_to        DATETIME,
    set_by              INT NOT NULL,
    created_at          DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES dairy_companies(id),
    FOREIGN KEY (set_by)     REFERENCES dairy_company_admins(id),
    INDEX idx_company_cattle (company_id, cattle_type)
);

-- ─────────────────────────────────────────────────────────────
-- 10. MILK COLLECTIONS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS milk_collections (
    id               INT AUTO_INCREMENT PRIMARY KEY,
    farmer_id        INT NOT NULL,
    owner_id         INT NOT NULL,
    company_id       INT NOT NULL,
    collection_date  DATE NOT NULL,
    session          ENUM('morning','evening') DEFAULT 'morning',
    cattle_type      ENUM('cow','buffalo') NOT NULL,
    quantity_liters  DECIMAL(8,2) NOT NULL,
    fat              DECIMAL(5,2),
    snf              DECIMAL(5,2),
    water_qty        DECIMAL(8,2) DEFAULT 0.00,
    price_id         INT NOT NULL,
    amount           DECIMAL(10,2) NOT NULL,
    created_at       DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (farmer_id)  REFERENCES farmers(id),
    FOREIGN KEY (owner_id)   REFERENCES dairy_owners(id),
    FOREIGN KEY (company_id) REFERENCES dairy_companies(id),
    FOREIGN KEY (price_id)   REFERENCES milk_prices(id),
    INDEX idx_farmer_date  (farmer_id, collection_date),
    INDEX idx_owner_date   (owner_id, collection_date),
    INDEX idx_company_date (company_id, collection_date)
);

-- ─────────────────────────────────────────────────────────────
-- 11. FARMER PAYMENTS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS farmer_payments (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    farmer_id    INT NOT NULL,
    owner_id     INT NOT NULL,
    payment_date DATE NOT NULL,
    amount       DECIMAL(10,2) NOT NULL,
    payment_mode ENUM('cash','upi','bank_transfer') NOT NULL,
    proof_url    VARCHAR(500),
    notes        TEXT,
    created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (farmer_id) REFERENCES farmers(id),
    FOREIGN KEY (owner_id)  REFERENCES dairy_owners(id),
    INDEX idx_farmer (farmer_id)
);

-- ─────────────────────────────────────────────────────────────
-- 12. OWNER PAYMENTS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS owner_payments (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    owner_id     INT NOT NULL,
    admin_id     INT NOT NULL,
    payment_date DATE NOT NULL,
    amount       DECIMAL(10,2) NOT NULL,
    payment_mode ENUM('cash','upi','bank_transfer') NOT NULL,
    proof_url    VARCHAR(500),
    notes        TEXT,
    created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES dairy_owners(id),
    FOREIGN KEY (admin_id) REFERENCES dairy_company_admins(id),
    INDEX idx_owner (owner_id)
);

-- ─────────────────────────────────────────────────────────────
-- 13. NOTIFICATIONS
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    sender_type   ENUM('system','super_admin','dairy_company_admin','dairy_owner','farmer') NOT NULL,
    sender_id     INT,
    receiver_type ENUM('system','super_admin','dairy_company_admin','dairy_owner','farmer') NOT NULL,
    receiver_id   INT NOT NULL,
    message       TEXT NOT NULL,
    notif_type    ENUM('registration','approval','rejection','milk_entry','payment','general') NOT NULL,
    is_read       BOOLEAN DEFAULT FALSE,
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_receiver (receiver_type, receiver_id),
    INDEX idx_created  (created_at)
);
