
package com.example.demo.service;

import java.time.LocalDate;
import java.time.DayOfWeek;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.entity.Problem;
import com.example.demo.entity.WeeklyProgress;
import com.example.demo.repository.ProblemRepository;
import com.example.demo.repository.WeeklyProgressRepository;

@Service
public class WeeklyProgressService {

    @Autowired
    private WeeklyProgressRepository weeklyProgressRepository;

    @Autowired
    private ProblemRepository problemRepository;

    // REBUILD WEEKLY PROGRESS FROM ACTUAL PROBLEMS
    @Transactional
    public void recalculateWeeklyProgress(String username) {

        List<Problem> problems =
                problemRepository.findByUser_Email(username);

        // Count problems solved on each date
        Map<LocalDate, Integer> dailyCounts = new TreeMap<>();

        for (int i = 0; i < problems.size(); i++) {

            LocalDate solvedDate = problems.get(i).getSolvedDate();

            if (solvedDate != null) {

                dailyCounts.put(
                    solvedDate,
                    dailyCounts.getOrDefault(solvedDate, 0) + 1
                );
            }
        }

        // Remove old weekly progress records
        List<WeeklyProgress> oldRecords =
                weeklyProgressRepository.findByUsername(username);

        weeklyProgressRepository.deleteAll(oldRecords);

        // Save recalculated records
        for (Map.Entry<LocalDate, Integer> entry :
                dailyCounts.entrySet()) {

            WeeklyProgress progress = new WeeklyProgress();

            progress.setUsername(username);
            progress.setDate(entry.getKey());
            progress.setProblemSolved(entry.getValue());

            weeklyProgressRepository.save(progress);
        }
    }

    // ADD/UPDATE WEEKLY PROGRESS
    public void updateWeeklyProgress(String username) {

        recalculateWeeklyProgress(username);
    }

    // GET CURRENT WEEK PROGRESS
    public List<WeeklyProgress> getWeeklyProgress(String username) {

        LocalDate today = LocalDate.now();

        LocalDate monday = today.with(DayOfWeek.MONDAY);

        LocalDate sunday = today.with(DayOfWeek.SUNDAY);

        return weeklyProgressRepository
                .findByUsernameAndDateBetweenOrderByDateAsc(
                        username,
                        monday,
                        sunday
                );
    }
}
