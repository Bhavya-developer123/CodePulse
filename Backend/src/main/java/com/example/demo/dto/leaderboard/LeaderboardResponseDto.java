
package com.example.demo.dto.leaderboard;

import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class LeaderboardResponseDto {

    private int totalUsers;
    private int yourRank;
    private int yourXp;
    private int yourSolved;

    private List<LeaderboardUserDto> leaderboard;
}
