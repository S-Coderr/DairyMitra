package com.dairy.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Data
public class ForgotPasswordRequest {
    @NotBlank
    private String emailOrPhone;
    @NotBlank
    private String securityQuestion;
    @NotBlank
    private String securityAnswer;
    @NotBlank
    private String newPassword;
}
