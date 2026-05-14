package com.dairy.dto.response;

import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class LoginResponse {
    private String token;
    private String role;
    private Integer userId;
    private String name;
    private Integer companyId;
    private Boolean profileComplete;
    private String approvalStatus;
}
