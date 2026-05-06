package com.freelance.freelanceProject.dto;

public class RegisterDTO {

    private String firstName;
    private String lastName;
    private String email;
    private String password;
    private String role; // "FREELANCE" ou "CLIENT"

    public RegisterDTO() {}

    public String getFirstName()           { return firstName; }
    public void   setFirstName(String v)   { this.firstName = v; }

    public String getLastName()            { return lastName; }
    public void   setLastName(String v)    { this.lastName = v; }

    public String getEmail()               { return email; }
    public void   setEmail(String v)       { this.email = v; }

    public String getPassword()            { return password; }
    public void   setPassword(String v)    { this.password = v; }

    public String getRole()                { return role; }
    public void   setRole(String v)        { this.role = v; }
}
