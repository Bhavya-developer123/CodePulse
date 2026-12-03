
package com.example.demo.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.dto.ProblemResponseDto;
import com.example.demo.dto.ProblemUpdateRequestDto;
import com.example.demo.entity.Problem;
import com.example.demo.entity.User;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.ProblemRepository;
import com.example.demo.repository.ProblemSpecification;
import com.example.demo.repository.UserRepository;
import com.example.demo.validation.ProblemQueryValidator;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class ProblemService {

    @Autowired
    private ProblemRepository problemRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StatsService statsService;

    @Autowired
    private WeeklyProgressService weeklyProgressService;

    @Autowired
    private StreakService streakService;

    @Autowired
    private ActivityService activityService;


    // GET LOGGED-IN USER EMAIL
    private String getLoggedInUserEmail() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()) {
            throw new RuntimeException("User is not authenticated");
        }

        return authentication.getName();
    }


    // ADD PROBLEM
    public Problem addProblem(Problem problem) {

        String email = getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        problem.setUser(user);

        boolean alreadyExists =
                problemRepository.existsByUser_IdAndTitleIgnoreCaseAndPlatformIgnoreCase(
                        user.getId(),
                        problem.getTitle(),
                        problem.getPlatform()
                );

        if (alreadyExists) {
            throw new IllegalArgumentException(
                    "Problem already added: " + problem.getTitle()
            );
        }

        Problem saved = problemRepository.save(problem);

        log.info(
                "Problem solved: userId={}, title={}, difficulty={}",
                user.getId(),
                problem.getTitle(),
                problem.getDifficulty()
        );

        statsService.updateOnProblemSolved(
                email,
                problem.getDifficulty()
        );

        weeklyProgressService.updateWeeklyProgress(email);

        streakService.recalculateStreak(email);

        activityService.logProblemSolved(
                email,
                saved.getTitle()
        );

        return saved;
    }


    // GET ALL PROBLEMS OF LOGGED-IN USER
    public List<Problem> getAllProblems() {

        String email = getLoggedInUserEmail();

        return problemRepository.findByUser_Email(email);
    }


    // GET LOGGED-IN USER PROBLEMS
    public List<Problem> getLoggedInUserProblems() {

        return getAllProblems();
    }


    // GET LOGGED-IN USER ID
    public int getLoggedInUserId() {

        String email = getLoggedInUserEmail();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));

        return user.getId();
    }


    // FIND A PROBLEM THAT BELONGS TO THE LOGGED-IN USER
    private Problem getOwnedProblem(int id) {

        String email = getLoggedInUserEmail();

        Problem problem = problemRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Problem not found with id: " + id
                        ));

        if (problem.getUser() == null ||
                !problem.getUser().getEmail().equalsIgnoreCase(email)) {

            throw new ResourceNotFoundException("Problem not found");
        }

        return problem;
    }


    // GET PROBLEM BY ID
    public Problem getProblemById(int id) {

        return getOwnedProblem(id);
    }


    // GET PROBLEMS BY USER ID
    // Keep this method restricted to ADMIN endpoints.
    public List<Problem> getByUserId(int userId) {

        return problemRepository.findByUser_Id(userId);
    }


 @Transactional
public void deleteProblem(int id) {

    String email = getLoggedInUserEmail();

    Problem problem = getOwnedProblem(id);

    problemRepository.delete(problem);

    statsService.recalculateStats(email);

    streakService.recalculateStreak(email);

    log.info(
            "Problem deleted: userEmail={}, problemId={}, title={}",
            email,
            id,
            problem.getTitle()
    );
}


    // UPDATE PROBLEM
    // UPDATE PROBLEM
@Transactional
public Problem updateProblem(int id, ProblemUpdateRequestDto dto) {

    String email = getLoggedInUserEmail();

    Problem existingProblem = getOwnedProblem(id);

    // Prevent duplicate title + platform entries
    boolean duplicateExists =
            problemRepository.findByUser_Email(email)
                    .stream()
                    .anyMatch(problem ->
                            problem.getId() != id &&
                            problem.getTitle().equalsIgnoreCase(dto.getTitle()) &&
                            problem.getPlatform().equalsIgnoreCase(dto.getPlatform())
                    );

    if (duplicateExists) {
        throw new IllegalArgumentException(
                "Another problem with the same title and platform already exists"
        );
    }

    existingProblem.setTitle(dto.getTitle());
    existingProblem.setDifficulty(dto.getDifficulty());
    existingProblem.setTopic(dto.getTopic());
    existingProblem.setPlatform(dto.getPlatform());
    existingProblem.setSolvedDate(dto.getSolvedDate());

    Problem saved = problemRepository.save(existingProblem);

statsService.recalculateStats(email);
weeklyProgressService.recalculateWeeklyProgress(email);

streakService.recalculateStreak(email);
return saved;
}


    // GET PAGINATED PROBLEMS
    public Page<Problem> getProblems(
            int page,
            int size,
            String sortBy,
            String direction) {

        String email = getLoggedInUserEmail();

        Sort sort = direction.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);

        return problemRepository.findByUser_Email(email, pageable);
    }


    // FILTER PROBLEMS
    public Page<Problem> filterProblems(
            String difficulty,
            String topic,
            String platform,
            int page,
            int size,
            String sortBy,
            String direction) {

        String email = getLoggedInUserEmail();

        Sort sort = direction.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);

        Specification<Problem> specification =
                ProblemSpecification.filterProblems(
                        email,
                        null,
                        difficulty,
                        topic,
                        platform
                );

        return problemRepository.findAll(specification, pageable);
    }


    // SEARCH PROBLEMS
    public Page<Problem> searchProblems(
            String title,
            int page,
            int size,
            String sortBy,
            String direction) {

        String email = getLoggedInUserEmail();

        Sort sort = direction.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);

        return problemRepository
                .findByUser_EmailAndTitleContainingIgnoreCase(
                        email,
                        title,
                        pageable
                );
    }


    // ADVANCED QUERY
    public Page<ProblemResponseDto> queryProblems(
            String title,
            String difficulty,
            String topic,
            String platform,
            int page,
            int size,
            String sortBy,
            String direction) {

        ProblemQueryValidator.validate(
                page,
                size,
                sortBy,
                direction
        );

        Sort sort = direction.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);

        String email = getLoggedInUserEmail();

        Specification<Problem> specification =
                ProblemSpecification.filterProblems(
                        email,
                        title,
                        difficulty,
                        topic,
                        platform
                );

        Page<Problem> problems =
                problemRepository.findAll(specification, pageable);

        return problems.map(problem ->
                new ProblemResponseDto(
                        problem.getId(),
                        problem.getUser().getEmail(),
                        problem.getTitle(),
                        problem.getDifficulty(),
                        problem.getTopic(),
                        problem.getPlatform(),
                        problem.getSolvedDate()
                )
        );
    }
}
