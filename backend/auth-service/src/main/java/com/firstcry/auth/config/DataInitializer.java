package com.firstcry.auth.config;

import com.firstcry.auth.entity.Role;
import com.firstcry.auth.entity.RoleEntity;
import com.firstcry.auth.entity.User;
import com.firstcry.auth.repository.RoleRepository;
import com.firstcry.auth.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        RoleEntity adminRole = roleRepository.findByName(Role.ROLE_ADMIN.name())
                .orElseGet(() -> roleRepository.save(new RoleEntity(Role.ROLE_ADMIN.name(), "Administrator with full access")));
        RoleEntity customerRole = roleRepository.findByName(Role.ROLE_CUSTOMER.name())
                .orElseGet(() -> roleRepository.save(new RoleEntity(Role.ROLE_CUSTOMER.name(), "Standard FirstCry customer")));

        if (!userRepository.existsByEmail("admin@firstcry.com")) {
            User admin = new User(
                    "admin@firstcry.com",
                    passwordEncoder.encode("admin123"),
                    "FirstCry Admin",
                    "+91 9876543210",
                    "FirstCry HQ, Koregaon Park",
                    Role.ROLE_ADMIN
            );
            admin.setCity("Pune");
            admin.setState("Maharashtra");
            admin.setPincode("411001");
            admin.setRoleEntity(adminRole);
            userRepository.save(admin);
            logger.info("Initialized default ADMIN user: admin@firstcry.com");
        }

        if (!userRepository.existsByEmail("customer@firstcry.com")) {
            User customer = new User(
                    "customer@firstcry.com",
                    passwordEncoder.encode("password123"),
                    "Pooja Sharma",
                    "+91 9123456780",
                    "Flat 402, Lotus Residency, Bandra West",
                    Role.ROLE_CUSTOMER
            );
            customer.setCity("Mumbai");
            customer.setState("Maharashtra");
            customer.setPincode("400050");
            customer.setRoleEntity(customerRole);
            userRepository.save(customer);
            logger.info("Initialized default CUSTOMER user: customer@firstcry.com");
        }
    }
}
