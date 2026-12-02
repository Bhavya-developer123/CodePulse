
package com.example.demo.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.example.demo.entity.Stats;
import com.example.demo.service.StatsService;

@RestController
@RequestMapping("/stats")
public class StatsController {

    @Autowired
    private StatsService statsService;

    @GetMapping("/{username}")
    @PreAuthorize("@authorizationService.isOwnerOrAdmin(authentication, #p0)")
    public Stats findByUsername(@PathVariable String username) {

        return statsService.getStats(username);
    }
}
