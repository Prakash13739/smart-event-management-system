package com.smarteventhub.authservice.service;

import com.smarteventhub.authservice.entity.Role;
import com.smarteventhub.authservice.entity.User;
import com.smarteventhub.authservice.repository.RoleRepository;
import com.smarteventhub.authservice.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.HashSet;
import java.util.Set;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // 1. Seed Roles
        Role userRole = roleRepository.findByRoleName("ROLE_USER")
                .orElseGet(() -> roleRepository.save(new Role("ROLE_USER")));

        Role adminRole = roleRepository.findByRoleName("ROLE_ADMIN")
                .orElseGet(() -> roleRepository.save(new Role("ROLE_ADMIN")));

        roleRepository.findByRoleName("ROLE_ORGANIZER")
                .orElseGet(() -> roleRepository.save(new Role("ROLE_ORGANIZER")));

        // 2. Seed Users
        if (userRepository.findByEmail("prakash@gmail.com").isEmpty()) {
            User user = new User();
            user.setFirstName("Prakash");
            user.setLastName("Kumar");
            user.setEmail("prakash@gmail.com");
            user.setPasswordHash(passwordEncoder.encode("password"));
            user.setPhoneNumber("9999999999");
            user.setIsActive(true);
            user.setEmailVerified(true);
            
            Set<Role> roles = new HashSet<>();
            roles.add(userRole);
            user.setRoles(roles);
            
            userRepository.save(user);
            System.out.println("Seeded default user: prakash@gmail.com");
        }

        if (userRepository.findByEmail("admin@smarteventhub.com").isEmpty()) {
            User admin = new User();
            admin.setFirstName("System");
            admin.setLastName("Admin");
            admin.setEmail("admin@smarteventhub.com");
            admin.setPasswordHash(passwordEncoder.encode("adminpassword"));
            admin.setPhoneNumber("8888888888");
            admin.setIsActive(true);
            admin.setEmailVerified(true);
            
            Set<Role> roles = new HashSet<>();
            roles.add(adminRole);
            admin.setRoles(roles);
            
            userRepository.save(admin);
            System.out.println("Seeded default admin: admin@smarteventhub.com");
        }
    }
}
