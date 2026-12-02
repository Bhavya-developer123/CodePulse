package com.example.demo.controller;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.service.StatsService;
import com.example.demo.service.WeeklyProgressService;

@RestController
@RequestMapping("/api/v1/dashboard")
public class DashboardController {

    private final StatsService statsService;
    private final WeeklyProgressService weeklyProgressService;

    public DashboardController(
            StatsService statsService,
            WeeklyProgressService weeklyProgressService) {

        this.statsService = statsService;
        this.weeklyProgressService = weeklyProgressService;
    }

    @GetMapping
    public Map<String, Object> getDashboard(Authentication authentication) {

        // JWT username is the logged-in user's email
        String email = authentication.getName();

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("stats", statsService.getStats(email));
        response.put(
                "weeklyProgress",
                weeklyProgressService.getWeeklyProgress(email)
        );

        return response;
    }
}