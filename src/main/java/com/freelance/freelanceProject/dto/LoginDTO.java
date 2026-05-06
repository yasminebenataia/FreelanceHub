package com.freelance.freelanceProject.dto;

public class LoginDTO {

    private String email;
    private String password;

    public LoginDTO() {}

    public String getEmail()            { return email; }
    public void   setEmail(String v)    { this.email = v; }

    public String getPassword()         { return password; }
    public void   setPassword(String v) { this.password = v; }
}