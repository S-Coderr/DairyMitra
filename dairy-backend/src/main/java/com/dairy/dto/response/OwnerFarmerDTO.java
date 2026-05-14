package com.dairy.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OwnerFarmerDTO {
    private Integer ownerId;
    private String ownerName;
    private String ownerCode;
    private String dairyName;
    private List<FarmerSummaryDTO> farmers;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class FarmerSummaryDTO {
        private Integer farmerId;
        private String name;
        private String farmerCode;
    }
}
