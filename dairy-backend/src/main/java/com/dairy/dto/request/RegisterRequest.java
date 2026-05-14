package com.dairy.dto.request;

import com.dairy.entity.TempRegistration;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Data
public class RegisterRequest {
    @NotBlank(message = "Name is required")
    private String name;

    private String email;
    private String phone;

    @NotBlank(message = "Password is required")
    private String password;

    @NotBlank(message = "Security question is required")
    private String securityQuestion;

    @NotBlank(message = "Security answer is required")
    private String securityAnswer;

    @NotNull(message = "User type is required")
    private TempRegistration.UserType userType;

    // For farmer / dairy_owner: which company
    private Integer companyId;
    private String city;
    private String state;

    // For dairy_owner
    private String dairyName;
    private String dairyCity;

    // For farmer
    private Integer ownerId;
    private Integer adminId;
    private String cattleDetails;
}
