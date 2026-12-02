package com.example.demo.service;

import java.time.LocalDate;
import java.time.DayOfWeek;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.entity.WeeklyProgress;
import com.example.demo.repository.WeeklyProgressRepository;

@Service
public class WeeklyProgressService {

    @Autowired
    private WeeklyProgressRepository weeklyProgressRepository;

    public void updateWeeklyProgress(String username) {

        LocalDate today = LocalDate.now();

        WeeklyProgress progress =
                weeklyProgressRepository
                .findByUsernameAndDate(username, today);

        if (progress == null) {

            progress = new WeeklyProgress();

            progress.setUsername(username);
            progress.setDate(today);
            progress.setProblemSolved(1);

        } else {

            progress.setProblemSolved(
                    progress.getProblemSolved() + 1
            );
        }

        weeklyProgressRepository.save(progress);
    }

    public List<WeeklyProgress> getWeeklyProgress(String username) {

        LocalDate today = LocalDate.now();

        LocalDate monday = today.with(
                DayOfWeek.MONDAY
        );

        LocalDate sunday = today.with(
                DayOfWeek.SUNDAY
        );

        return weeklyProgressRepository
                .findByUsernameAndDateBetweenOrderByDateAsc(
                        username,
                        monday,
                        sunday
                );
    }
}