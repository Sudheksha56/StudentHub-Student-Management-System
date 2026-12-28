-- ============================================================================
-- StudentHub Backend API — MySQL Database Schema (Codomax Module 03)
-- ============================================================================

-- Create the database if it does not already exist
CREATE DATABASE IF NOT EXISTS studenthub_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Switch to the StudentHub database
USE studenthub_db;

-- Create the students table
CREATE TABLE IF NOT EXISTS students (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  registerNumber VARCHAR(50) NOT NULL,
  email VARCHAR(150) NOT NULL,
  department VARCHAR(100) NOT NULL,
  year TINYINT UNSIGNED NOT NULL,
  phone VARCHAR(10) NOT NULL,
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  UNIQUE KEY uq_students_registerNumber (registerNumber),
  UNIQUE KEY uq_students_email (email),
  KEY idx_students_department (department),
  KEY idx_students_year (year),
  KEY idx_students_status (status),

  CONSTRAINT chk_students_year CHECK (year BETWEEN 1 AND 4),
  CONSTRAINT chk_students_phone CHECK (phone REGEXP '^[0-9]{10}$')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
