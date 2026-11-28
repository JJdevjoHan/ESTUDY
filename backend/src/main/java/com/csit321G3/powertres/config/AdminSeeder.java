package com.csit321G3.powertres.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.csit321G3.powertres.role.entity.RoleEntity;
import com.csit321G3.powertres.role.repository.RoleRepository;
import com.csit321G3.powertres.role.user.UserProfile;
import com.csit321G3.powertres.role.user.UserRepository;
import com.csit321G3.powertres.role.user.administrator.entity.AdminEntity;
import com.csit321G3.powertres.role.user.administrator.repository.AdminRepository;

// Admins are never self-registered. This creates ONE admin on startup from application.properties
// (estudy.admin.*), only if that email does not exist yet. Leave estudy.admin.email empty to skip it.
@Component
public class AdminSeeder implements CommandLineRunner {

    private final UserRepository users;
    private final RoleRepository roles;
    private final AdminRepository admins;
    private final PasswordEncoder encoder;

    @Value("${estudy.admin.email:}")
    private String email;

    @Value("${estudy.admin.password:}")
    private String password;

    @Value("${estudy.admin.username:admin}")
    private String username;

    @Value("${estudy.admin.first-name:System}")
    private String firstName;

    @Value("${estudy.admin.last-name:Administrator}")
    private String lastName;

    public AdminSeeder(UserRepository users, RoleRepository roles, AdminRepository admins, PasswordEncoder encoder) {
        this.users = users;
        this.roles = roles;
        this.admins = admins;
        this.encoder = encoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (email == null || email.isBlank() || password == null || password.isBlank()) {
            return;
        }
        String cleanEmail = email.trim().toLowerCase();
        if (users.existsByEmail(cleanEmail) || users.existsByUsername(username.trim())) {
            return;
        }

        RoleEntity role = roles.findByRoleName("ADMIN").orElseGet(() -> {
            RoleEntity created = new RoleEntity();
            created.setRoleName("ADMIN");
            return roles.save(created);
        });

        UserProfile user = new UserProfile();
        user.setUsername(username.trim());
        user.setEmail(cleanEmail);
        user.setPassword(encoder.encode(password));
        user.setRole(role);
        user = users.save(user);

        AdminEntity admin = new AdminEntity();
        admin.setUser(user);
        admin.setFname(firstName);
        admin.setLname(lastName);
        admin.setAccesslevel("SUPER");
        admins.save(admin);
    }
}
