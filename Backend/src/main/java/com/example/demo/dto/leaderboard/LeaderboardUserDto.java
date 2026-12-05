
package com.example.demo.dto.leaderboard;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class LeaderboardUserDto {

    private int rank;
    private String username;
    private int xp;
    private int solved;
    private boolean currentUser;
}
