package com.example.todobackend.dto;

import lombok.Data;

@Data
public class AuthRequest {
    private String email;
    private String password;
}
