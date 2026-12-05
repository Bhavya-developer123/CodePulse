package com.example.demo.dto.weekly;

import java.time.LocalDate;

import lombok.Data;

@Data
public class WeeklyProgressDto {
    private LocalDate date;
private int problemsSolved;
}
