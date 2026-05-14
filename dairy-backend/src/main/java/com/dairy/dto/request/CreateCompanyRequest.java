package com.dairy.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.*;
import java.util.List;

@Data
public class CreateCompanyRequest {
    @NotBlank(message = "Company name is required")
    private String name;

    private List<CityEntry> cities;

    @Data
    public static class CityEntry {
        private String state;
        private String city;
    }
}
