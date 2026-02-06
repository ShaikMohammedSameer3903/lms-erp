-- Insert roles if they don't exist
INSERT IGNORE INTO roles (name) VALUES 
  ('SUPER_ADMIN'),
  ('ADMIN'),
  ('FACULTY'),
  ('STUDENT'),
  ('FINANCE');

-- Insert demo users
-- Note: Passwords are hashed with BCrypt (prefix \\\$)
-- All passwords are hashed version of 'password123'
INSERT INTO users (email, password, first_name, last_name, role, created_at, updated_at) VALUES
  -- Super Admin
  ('superadmin@lms-erp.com', '\\\', 'System', 'Super Admin', 'SUPER_ADMIN', NOW(), NOW()),
  -- Admin
  ('admin@lms-erp.com', '\\\', 'Admin', 'User', 'ADMIN', NOW(), NOW()),
  -- Faculty
  ('john.doe@lms-erp.com', '\\\', 'John', 'Doe', 'FACULTY', NOW(), NOW()),
  ('sarah.smith@lms-erp.com', '\\\', 'Sarah', 'Smith', 'FACULTY', NOW(), NOW()),
  -- Students
  ('student1@lms-erp.com', '\\\', 'Student', 'One', 'STUDENT', NOW(), NOW()),
  ('student2@lms-erp.com', '\\\', 'Student', 'Two', 'STUDENT', NOW(), NOW()),
  -- Finance
  ('finance@lms-erp.com', '\\\', 'Finance', 'Officer', 'FINANCE', NOW(), NOW());

-- Insert some sample courses
INSERT INTO courses (code, title, description, credits, semester, created_by, created_at, updated_at) VALUES
  ('CS101', 'Introduction to Computer Science', 'Basic concepts of programming and computer science', 3, 'FALL', 1, NOW(), NOW()),
  ('MATH101', 'Calculus I', 'Differential and integral calculus', 4, 'FALL', 1, NOW(), NOW()),
  ('PHYS101', 'Physics I', 'Mechanics, heat, and waves', 4, 'SPRING', 1, NOW(), NOW());

-- Enroll students in courses
INSERT INTO enrollments (student_id, course_id, semester, enrollment_date, status, created_at, updated_at) VALUES
  (5, 1, 'FALL', NOW(), 'ENROLLED', NOW(), NOW()), -- Student 1 in CS101
  (5, 2, 'FALL', NOW(), 'ENROLLED', NOW(), NOW()), -- Student 1 in MATH101
  (6, 1, 'FALL', NOW(), 'ENROLLED', NOW(), NOW()), -- Student 2 in CS101
  (6, 3, 'SPRING', NOW(), 'ENROLLED', NOW(), NOW()); -- Student 2 in PHYS101

-- Assign faculty to courses
INSERT INTO course_faculty (course_id, faculty_id, semester, created_at) VALUES
  (1, 3, 'FALL', NOW()), -- John Doe teaches CS101
  (2, 4, 'FALL', NOW()), -- Sarah Smith teaches MATH101
  (3, 3, 'SPRING', NOW()); -- John Doe teaches PHYS101
