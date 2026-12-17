
package com.example.demo.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import com.example.demo.entity.Problem;

public interface ProblemRepository extends JpaRepository<Problem, Integer>,
        JpaSpecificationExecutor<Problem> {

    boolean existsByUser_IdAndTitleIgnoreCaseAndPlatformIgnoreCase(
            int userId,
            String title,
            String platform
    );

    List<Problem> findByUser_Id(int userId);

    Page<Problem> findByDifficultyIgnoreCase(
            String difficulty, Pageable pageable);

    Page<Problem> findByTopicIgnoreCase(
            String topic, Pageable pageable);

    Page<Problem> findByPlatformIgnoreCase(
            String platform, Pageable pageable);

    Page<Problem> findByDifficultyIgnoreCaseAndTopicIgnoreCase(
            String difficulty, String topic, Pageable pageable);

    Page<Problem> findByTitleContainingIgnoreCase(
            String title, Pageable pageable);

    List<Problem> findByUser_Email(String email);

    boolean existsByUser_EmailAndTitleIgnoreCaseAndPlatformIgnoreCase(
            String email,
            String title,
            String platform
    );
    Page<Problem> findByUser_Email(
    String email,
    Pageable pageable
);

Page<Problem> findByUser_EmailAndDifficultyIgnoreCase(
    String email,
    String difficulty,
    Pageable pageable
);

Page<Problem> findByUser_EmailAndTopicIgnoreCase(
    String email,
    String topic,
    Pageable pageable
);

Page<Problem> findByUser_EmailAndPlatformIgnoreCase(
    String email,
    String platform,
    Pageable pageable
);

Page<Problem> findByUser_EmailAndDifficultyIgnoreCaseAndTopicIgnoreCase(
    String email,
    String difficulty,
    String topic,
    Pageable pageable
);

Page<Problem> findByUser_EmailAndTitleContainingIgnoreCase(
    String email,
    String title,
    Pageable pageable
);

Optional<Problem> findByIdAndUser_Email(
    int id,
    String email
);
Optional<Problem> findByUser_IdAndTitleIgnoreCaseAndPlatformIgnoreCase(
        int userId,
        String title,
        String platform
);
}
