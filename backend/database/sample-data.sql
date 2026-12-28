-- ============================================================================
-- StudentHub Backend API — Sample Student Records (Codomax Module 03)
-- Run database.sql first, then execute this script to insert 12 sample rows.
-- ============================================================================

USE studenthub_db;

INSERT IGNORE INTO students
  (name, registerNumber, email, department, year, phone, status)
VALUES
  ('Arun Kumar', '26CC001', 'arun@example.com', 'Computer and Communication Engineering', 2, '9876543210', 'active'),
  ('Priya Nair', '26CS014', 'priya.nair@example.com', 'Computer Science', 3, '9845123670', 'active'),
  ('Karthik Raj', '26IT022', 'karthik.raj@example.com', 'Information Technology', 1, '9789054321', 'active'),
  ('Divya Sharma', '26EC009', 'divya.sharma@example.com', 'Electronics', 4, '9654321890', 'active'),
  ('Vikram Menon', '26EE017', 'vikram.menon@example.com', 'Electrical', 2, '9543218765', 'inactive'),
  ('Sneha Reddy', '26ME005', 'sneha.reddy@example.com', 'Mechanical', 3, '9432109876', 'active'),
  ('Rohan Iyer', '26CV011', 'rohan.iyer@example.com', 'Civil', 1, '9321098765', 'active'),
  ('Ananya Verma', '26CS031', 'ananya.verma@example.com', 'Computer Science', 4, '9123456780', 'active'),
  ('Harish Sundar', '26CC018', 'harish.sundar@example.com', 'Computer and Communication Engineering', 3, '9012345678', 'active'),
  ('Meena Krishnan', '26IT045', 'meena.krishnan@example.com', 'Information Technology', 2, '9887766554', 'inactive'),
  ('Deepak Balaji', '26EC027', 'deepak.balaji@example.com', 'Electronics', 1, '9776655443', 'active'),
  ('Kavya Subramanian', '26ME029', 'kavya.subramanian@example.com', 'Mechanical', 4, '9665544332', 'active');
