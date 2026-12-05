package com.example.demo.dto.ai;
import java.util.List;
import lombok.Data;
import lombok.NoArgsConstructor;
import com.fasterxml.jackson.annotation.JsonProperty;
@Data
@NoArgsConstructor
public class ConsistencyRequest {
    @JsonProperty("daily_activity")
    private List<Integer> dailyActivity;
}
