package com.example.demo.dto.problem;

import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import lombok.Data;

@Data
public class ProblemUpdateRequestDto {

    @NotBlank
    private String title;

    @NotBlank
    private String difficulty;

    @NotBlank
    private String topic;

    @NotBlank
    private String platform;

    @NotNull
    private LocalDate solvedDate;
}