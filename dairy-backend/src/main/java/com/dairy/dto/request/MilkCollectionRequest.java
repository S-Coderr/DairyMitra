package com.dairy.dto.request;

import com.dairy.entity.MilkCollection;
import com.dairy.entity.MilkPrice;
import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class MilkCollectionRequest {
    @NotNull
    private Integer farmerId;

    @NotNull
    private LocalDate collectionDate;

    private MilkCollection.Session session = MilkCollection.Session.morning;

    @NotNull @NotEmpty
    private List<MilkEntry> entries;

    @Data
    public static class MilkEntry {
        @NotNull
        private MilkPrice.CattleType cattleType;

        @NotNull @Positive
        private BigDecimal quantityLiters;

        private BigDecimal fat;
        private BigDecimal snf;
        private BigDecimal waterQty = BigDecimal.ZERO;
    }
}
