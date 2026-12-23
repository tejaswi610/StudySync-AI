package com.studysync.backend.dashboard;

import com.studysync.backend.progress.dto.ProgressResponse;
import com.studysync.backend.studyplan.dto.StudyTaskResponse;
import com.studysync.backend.user.dto.UserResponse;
import java.math.BigDecimal;
import java.util.List;

public record DashboardResponse(
        UserResponse user,
        long selectedSubjects,
        long totalTopics,
        long completedTopics,
        long inProgressTopics,
        long notStartedTopics,
        BigDecimal averageMastery,
        BigDecimal completionPercentage,
        List<ProgressResponse> weakTopics,
        List<ProgressResponse> revisionDue,
        List<StudyTaskResponse> todaysTasks,
        List<StudyTaskResponse> upcomingTasks) {
}
