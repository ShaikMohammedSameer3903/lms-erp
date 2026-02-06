-- Insert users (using name instead of first_name/last_name)
INSERT IGNORE INTO users (email, password, name, role, department)
SELECT 'superadmin@lms-erp.com', u.password, 'System Super Admin', 'SUPER_ADMIN', NULL
FROM users u
WHERE u.email = 'superadmin@lms.local'
LIMIT 1;

INSERT IGNORE INTO users (email, password, name, role, department)
SELECT 'admin@lms-erp.com', u.password, 'Admin User', 'ADMIN', NULL
FROM users u
WHERE u.email = 'admin@lms.local'
LIMIT 1;

INSERT IGNORE INTO users (email, password, name, role, department)
SELECT 'john.doe@lms-erp.com', u.password, 'John Doe', 'FACULTY', NULL
FROM users u
WHERE u.email = 'faculty@lms.local'
LIMIT 1;

INSERT IGNORE INTO users (email, password, name, role, department)
SELECT 'sarah.smith@lms-erp.com', u.password, 'Sarah Smith', 'FACULTY', NULL
FROM users u
WHERE u.email = 'faculty@lms.local'
LIMIT 1;

INSERT IGNORE INTO users (email, password, name, role, department)
SELECT 'student1@lms-erp.com', u.password, 'Student One', 'STUDENT', NULL
FROM users u
WHERE u.email = 'student@lms.local'
LIMIT 1;

INSERT IGNORE INTO users (email, password, name, role, department)
SELECT 'student2@lms-erp.com', u.password, 'Student Two', 'STUDENT', NULL
FROM users u
WHERE u.email = 'student@lms.local'
LIMIT 1;

INSERT IGNORE INTO users (email, password, name, role, department)
SELECT 'finance@lms-erp.com', u.password, 'Finance Officer', 'FINANCE', NULL
FROM users u
WHERE u.email = 'finance@lms.local'
LIMIT 1;

-- Insert courses (using course_name instead of title)
INSERT IGNORE INTO courses (course_name, credits, semester, faculty_id) VALUES
  ('CS101 - Introduction to Computer Science', 3, 'SEM1', 4),
  ('MATH101 - Calculus I', 4, 'SEM1', 4),
  ('PHYS101 - Physics I', 4, 'SEM2', 4);

-- Enroll students in courses
INSERT IGNORE INTO enrollments (course_id, student_id)
SELECT c.id, u.id
FROM courses c
JOIN users u ON u.email = 'student1@lms-erp.com'
WHERE c.course_name = 'CS101 - Introduction to Computer Science'
LIMIT 1;

INSERT IGNORE INTO enrollments (course_id, student_id)
SELECT c.id, u.id
FROM courses c
JOIN users u ON u.email = 'student1@lms-erp.com'
WHERE c.course_name = 'MATH101 - Calculus I'
LIMIT 1;

INSERT IGNORE INTO enrollments (course_id, student_id)
SELECT c.id, u.id
FROM courses c
JOIN users u ON u.email = 'student2@lms-erp.com'
WHERE c.course_name = 'CS101 - Introduction to Computer Science'
LIMIT 1;

INSERT IGNORE INTO enrollments (course_id, student_id)
SELECT c.id, u.id
FROM courses c
JOIN users u ON u.email = 'student2@lms-erp.com'
WHERE c.course_name = 'PHYS101 - Physics I'
LIMIT 1;

