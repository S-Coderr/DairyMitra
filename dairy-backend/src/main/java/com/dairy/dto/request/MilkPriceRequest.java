package com.dairy.dto.request;

import com.dairy.entity.MilkPrice;
import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;

@Data
public class MilkPriceRequest {
    @NotNull
    private MilkPrice.CattleType cattleType;

    @NotNull @Positive
    private BigDecimal fatPrice;

    @NotNull @Positive
    private BigDecimal snfPrice;
}
