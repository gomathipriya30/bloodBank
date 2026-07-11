package com.bloodbank.dto;

public class AuthResponse {

    private String token;
    private UserProfile user;

    public AuthResponse(String token, UserProfile user) {
        this.token = token;
        this.user = user;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public UserProfile getUser() { return user; }
    public void setUser(UserProfile user) { this.user = user; }

    public static class UserProfile {
        private String id;
        private String fullName;
        private String email;
        private String role;
        private String bloodType;

        public UserProfile(String id, String fullName, String email, String role, String bloodType) {
            this.id = id;
            this.fullName = fullName;
            this.email = email;
            this.role = role;
            this.bloodType = bloodType;
        }

        public String getId() { return id; }
        public String getFullName() { return fullName; }
        public String getEmail() { return email; }
        public String getRole() { return role; }
        public String getBloodType() { return bloodType; }
    }
}
