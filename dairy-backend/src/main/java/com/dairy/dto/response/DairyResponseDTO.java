package com.dairy.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DairyResponseDTO {
    private Integer id;
    private String name;
    private String dairyName;
    private Integer adminId;
}
