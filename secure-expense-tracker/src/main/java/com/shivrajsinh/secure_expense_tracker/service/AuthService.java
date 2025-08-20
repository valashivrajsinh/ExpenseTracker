package com.shivrajsinh.secure_expense_tracker.service;

    import com.shivrajsinh.secure_expense_tracker.model.User;
    import com.shivrajsinh.secure_expense_tracker.model.SignupRequest;
    import com.shivrajsinh.secure_expense_tracker.repository.UserRepository;
    import org.springframework.beans.factory.annotation.Autowired;
    import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
    import org.springframework.stereotype.Service;
    import com.shivrajsinh.secure_expense_tracker.model.LoginRequest;
    import org.springframework.security.crypto.password.PasswordEncoder;
    import org.springframework.security.core.context.SecurityContextHolder;


    @Service
    public class AuthService {

        @Autowired
        private UserRepository userRepository;
        @Autowired
        private JwtUtil jwtUtil;

        private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

        public User registerUser(SignupRequest request) {
            User user = new User();
            user.setName(request.getName());
            user.setEmail(request.getEmail());
            user.setPassword(passwordEncoder.encode(request.getPassword()));
            return userRepository.save(user);
        }

        public String loginUser(LoginRequest request) {
            User user = userRepository.findByEmail(request.getEmail()).orElse(null);
            if (user == null) {
                throw new RuntimeException("User not found");
            }

            if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
                throw new RuntimeException("Invalid password");
            }

            return jwtUtil.generateToken(user.getEmail());
        }

        public User getCurrentUser() {
            return (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        }
    }
