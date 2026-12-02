
package com.example.demo.service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.example.demo.dto.LeaderboardResponseDto;
import com.example.demo.dto.LeaderboardUserDto;
import com.example.demo.entity.Stats;
import com.example.demo.entity.User;
import com.example.demo.repository.StatsRepository;
import com.example.demo.repository.UserRepository;

@Service
public class LeaderboardService {

    private final StatsRepository statsRepository;
    private final UserRepository userRepository;

    public LeaderboardService(
            StatsRepository statsRepository,
            UserRepository userRepository) {

        this.statsRepository = statsRepository;
        this.userRepository = userRepository;
    }

    public LeaderboardResponseDto getLeaderboard() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String currentEmail = authentication.getName();

        List<User> users = userRepository.findAll();
        List<Stats> statsList = statsRepository.findAll();

        Map<String, Stats> statsMap = new HashMap<>();

        for (Stats stats : statsList) {
            statsMap.put(stats.getUsername(), stats);
        }

        List<LeaderboardUserDto> leaderboard = new ArrayList<>();

        for (User user : users) {

            Stats stats = statsMap.get(user.getEmail());

            int xp = stats != null ? stats.getXp() : 0;

            int solved = stats != null
                    ? stats.getTotalProblemsSolved()
                    : 0;

            String displayName =
                    user.getName() != null &&
                    !user.getName().isBlank()
                    ? user.getName()
                    : "CodePulse User";

            leaderboard.add(
                    new LeaderboardUserDto(
                            0,
                            displayName,
                            xp,
                            solved,
                            user.getEmail().equalsIgnoreCase(currentEmail)
                    )
            );
        }

        leaderboard.sort(
                Comparator.comparingInt(LeaderboardUserDto::getXp)
                        .reversed()
                        .thenComparing(
                                Comparator.comparingInt(
                                        LeaderboardUserDto::getSolved
                                ).reversed()
                        )
        );

        int yourRank = 0;
        int yourXp = 0;
        int yourSolved = 0;

        for (int i = 0; i < leaderboard.size(); i++) {

            LeaderboardUserDto user = leaderboard.get(i);

            LeaderboardUserDto rankedUser =
                    new LeaderboardUserDto(
                            i + 1,
                            user.getUsername(),
                            user.getXp(),
                            user.getSolved(),
                            user.isCurrentUser()
                    );

            leaderboard.set(i, rankedUser);

            if (user.isCurrentUser()) {
                yourRank = i + 1;
                yourXp = user.getXp();
                yourSolved = user.getSolved();
            }
        }

        return new LeaderboardResponseDto(
                users.size(),
                yourRank,
                yourXp,
                yourSolved,
                leaderboard
        );
    }
}
