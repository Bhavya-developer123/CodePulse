
package com.example.demo.controller;

import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.demo.dto.submission.SubmissionRequestDto;
import com.example.demo.dto.submission.SubmissionResponseDto;
import com.example.demo.service.SubmissionService;

@RestController
@RequestMapping("/api/v1/submissions")
public class SubmissionController {

    @Autowired
    private SubmissionService submissionService;


    // ADD SUBMISSION
    @PostMapping
    public ResponseEntity<SubmissionResponseDto> addSubmission(
            @Valid @RequestBody SubmissionRequestDto dto) {

        SubmissionResponseDto response =
                submissionService.addSubmission(dto);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }


    // GET MY SUBMISSION HISTORY
    @GetMapping
    public ResponseEntity<Page<SubmissionResponseDto>> getMySubmissions(

            @RequestParam(defaultValue = "0") int page,

            @RequestParam(defaultValue = "20") int size,

            @RequestParam(required = false) String platform) {

        Page<SubmissionResponseDto> response =
                submissionService.getMySubmissions(
                        page,
                        size,
                        platform
                );

        return ResponseEntity.ok(response);
    }


    // GET SUBMISSION BY ID
    @GetMapping("/{id}")
    public ResponseEntity<SubmissionResponseDto> getMySubmission(
            @PathVariable Long id) {

        SubmissionResponseDto response =
                submissionService.getMySubmission(id);

        return ResponseEntity.ok(response);
    }
}
