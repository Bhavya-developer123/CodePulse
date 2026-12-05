
package com.example.demo.controller;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dto.leaderboard.LeaderboardResponseDto;
import com.example.demo.service.LeaderboardService;

@RestController
@RequestMapping("/api/v1/leaderboard")
public class LeaderboardController {

    private final LeaderboardService leaderboardService;

    public LeaderboardController(
            LeaderboardService leaderboardService) {
        this.leaderboardService = leaderboardService;
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public LeaderboardResponseDto getLeaderboard() {
        return leaderboardService.getLeaderboard();
    }
}
