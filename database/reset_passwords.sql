-- Reset all user passwords to 'password123' (bcrypt hash)
-- This will update all existing users

-- Super Admin
UPDATE users SET password = '$2a$10$LamNtidfqJv24RdgKu8cseAjsTHnOCRzV6PbxHz5C7oLxuwoVI7t2' WHERE email = 'superadmin@lms.local';

-- Admin
UPDATE users SET password = '$2a$10$rVFM9oXbZrsyxF6Lg4rCROZIs7Cvz4yo6IhIxhXLsVps3yNRcLt/m' WHERE email = 'admin@lms.local';

-- Faculty
UPDATE users SET password = '$2a$10$0GGmYvPKAxyM1wh230RG..0D6Mx0Lq8cc2MWeSxlGfXv3ls.Mufha' WHERE email = 'faculty@lms.local';

-- Student
UPDATE users SET password = '$2a$10$N4vJVY2azScQJU.Zn3mRSesjbvWFX57U7AMQfQAJNCYOW85UlIwRe' WHERE email = 'student@lms.local';

-- Finance
UPDATE users SET password = '$2a$10$yMBEApOec3NZRTpQW5kPYOmVMFagSB56mu1pBKLadabEFYzorwmia' WHERE email = 'finance@lms.local';

-- Demo Super Admin
UPDATE users SET password = '$2a$10$LamNtidfqJv24RdgKu8cseAjsTHnOCRzV6PbxHz5C7oLxuwoVI7t2' WHERE email = 'superadmin@lms-erp.com';

-- Demo Admin
UPDATE users SET password = '$2a$10$rVFM9oXbZrsyxF6Lg4rCROZIs7Cvz4yo6IhIxhXLsVps3yNRcLt/m' WHERE email = 'admin@lms-erp.com';

-- Demo Faculty
UPDATE users SET password = '$2a$10$0GGmYvPKAxyM1wh230RG..0D6Mx0Lq8cc2MWeSxlGfXv3ls.Mufha' WHERE email = 'john.doe@lms-erp.com' OR email = 'sarah.smith@lms-erp.com';

-- Demo Students
UPDATE users SET password = '$2a$10$N4vJVY2azScQJU.Zn3mRSesjbvWFX57U7AMQfQAJNCYOW85UlIwRe' WHERE email LIKE 'student%@lms-erp.com';

-- Demo Finance
UPDATE users SET password = '$2a$10$yMBEApOec3NZRTpQW5kPYOmVMFagSB56mu1pBKLadabEFYzorwmia' WHERE email = 'finance@lms-erp.com';
