
package com.example.demo.dto.recommendation;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TopicProblemDto {

    private String title;

    private String topic;

    private String difficulty;
}
