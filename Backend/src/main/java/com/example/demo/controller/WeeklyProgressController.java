package com.example.demo.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.example.demo.entity.WeeklyProgress;
import com.example.demo.service.WeeklyProgressService;

@RestController
@RequestMapping("/weekly-progress")
@PreAuthorize(
    "@authorizationService.isOwnerOrAdmin(authentication,#username)"
)

public class WeeklyProgressController {

    @Autowired
    private WeeklyProgressService weeklyProgressService;

    @GetMapping("/{username}")
    public List<WeeklyProgress> getWeeklyProgress(
            @PathVariable String username) {

        return weeklyProgressService.getWeeklyProgress(username);
    }
}