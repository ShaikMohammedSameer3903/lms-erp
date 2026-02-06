package com.lms.erp.config;

import com.lms.erp.model.Course;
import com.lms.erp.model.Semester;
import com.lms.erp.model.User;
import com.lms.erp.model.enums.UserRole;
import com.lms.erp.repository.CourseRepository;
import com.lms.erp.repository.SemesterRepository;
import com.lms.erp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
@RequiredArgsConstructor
public class DataSeeder {

    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final SemesterRepository semesterRepository;
    private final PasswordEncoder passwordEncoder;

    @Bean
    public CommandLineRunner seedData() {
        return args -> {
            User superAdmin = ensureUser("Super Admin", "superadmin@lms.local", "Admin@123", UserRole.SUPER_ADMIN);
            User admin = ensureUser("Admin", "admin@lms.local", "Admin@123", UserRole.ADMIN);
            User finance = ensureUser("Finance", "finance@lms.local", "Admin@123", UserRole.FINANCE);
            User faculty = ensureUser("Faculty", "faculty@lms.local", "Admin@123", UserRole.FACULTY);
            User student = ensureUser("Student", "student@lms.local", "Admin@123", UserRole.STUDENT);

            Semester sem1 = ensureSemester("SEM1", true);

            if (courseRepository.count() == 0) {
                Course c = new Course();
                c.setCourseName("Introduction to Programming");
                c.setSemester(sem1.getCode());
                c.setFaculty(faculty);
                c.setCredits(4);
                courseRepository.save(c);
            }
        };
    }

    private User ensureUser(String name, String email, String password, UserRole role) {
        return userRepository.findByEmail(email).orElseGet(() -> {
            User u = new User();
            u.setName(name);
            u.setEmail(email);
            u.setPassword(passwordEncoder.encode(password));
            u.setRole(role);
            return userRepository.save(u);
        });
    }

    private Semester ensureSemester(String code, boolean active) {
        return semesterRepository.findByCode(code).orElseGet(() -> {
            Semester s = new Semester();
            s.setCode(code);
            s.setActive(active);
            return semesterRepository.save(s);
        });
    }
}
