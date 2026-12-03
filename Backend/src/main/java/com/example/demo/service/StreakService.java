
package com.example.demo.service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.TreeSet;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.entity.Problem;
import com.example.demo.entity.Streak;
import com.example.demo.repository.ProblemRepository;
import com.example.demo.repository.StreakRepository;

@Service
public class StreakService {

    @Autowired
    private StreakRepository streakRepository;

    @Autowired
    private ProblemRepository problemRepository;

    // RECALCULATE USER STREAK
    public void recalculateStreak(String username) {

        LocalDate today = LocalDate.now();

        // Get all problems solved by this user
        List<Problem> problems =
                problemRepository.findByUser_Email(username);

        // Store unique solved dates in sorted order
        TreeSet<LocalDate> uniqueDates = new TreeSet<>();

        for (int i = 0; i < problems.size(); i++) {

            LocalDate solvedDate = problems.get(i).getSolvedDate();

            if (solvedDate != null &&
                    !solvedDate.isAfter(today)) {

                uniqueDates.add(solvedDate);
            }
        }

        List<LocalDate> dates =
                new ArrayList<>(uniqueDates);

        int currentStreak = 0;
        int longestStreak = 0;

        // Calculate longest streak
        int runningStreak = 0;

        LocalDate previousDate = null;

        for (int i = 0; i < dates.size(); i++) {

            LocalDate currentDate = dates.get(i);

            if (previousDate != null &&
                    previousDate.plusDays(1).equals(currentDate)) {

                runningStreak++;

            } else {

                runningStreak = 1;
            }

            if (runningStreak > longestStreak) {

                longestStreak = runningStreak;
            }

            previousDate = currentDate;
        }

        // Calculate current streak
        if (!dates.isEmpty()) {

            LocalDate latestDate =
                    dates.get(dates.size() - 1);

            // Streak remains active if solved today or yesterday
            if (latestDate.equals(today) ||
                    latestDate.equals(today.minusDays(1))) {

                currentStreak = 1;

                LocalDate expectedDate =
                        latestDate.minusDays(1);

                for (int i = dates.size() - 2; i >= 0; i--) {

                    if (dates.get(i).equals(expectedDate)) {

                        currentStreak++;

                        expectedDate =
                                expectedDate.minusDays(1);

                    } else if (dates.get(i).isBefore(expectedDate)) {

                        break;
                    }
                }
            }
        }

        // Get or create streak record
        Streak streak =
                streakRepository.findByUsername(username);

        if (streak == null) {

            streak = new Streak();

            streak.setUsername(username);
        }

        streak.setCurrentStreak(currentStreak);
        streak.setLongestStreak(longestStreak);

        streak.setDate(
                dates.isEmpty()
                        ? null
                        : dates.get(dates.size() - 1)
        );

        streakRepository.save(streak);
    }

    // GET USER STREAK
    // GET USER STREAK
public Streak getStreak(String username) {

    // Recalculate streak using actual solved dates
    recalculateStreak(username);

    return streakRepository.findByUsername(username);
}
}
