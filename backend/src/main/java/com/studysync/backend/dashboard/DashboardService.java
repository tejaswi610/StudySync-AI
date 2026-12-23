package com.studysync.backend.dashboard;

import com.studysync.backend.academic.subject.UserSubjectRepository;
import com.studysync.backend.progress.ProgressService;
import com.studysync.backend.progress.dto.ProgressSummaryResponse;
import com.studysync.backend.studyplan.StudyTaskService;
import com.studysync.backend.user.UserService;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private static final int PREVIEW = 10;

    private final UserService users;
    private final UserSubjectRepository selections;
    private final ProgressService progress;
    private final StudyTaskService tasks;

    public DashboardService(UserService users, UserSubjectRepository selections,
                            ProgressService progress, StudyTaskService tasks) {
        this.users = users;
        this.selections = selections;
        this.progress = progress;
        this.tasks = tasks;
    }

    public DashboardResponse getDashboard(UUID userId) {
        ProgressSummaryResponse s = progress.getProgressSummary(userId);
        return new DashboardResponse(users.getUserById(userId), selections.countByUserId(userId),
                s.totalTopics(), s.completedTopics(), s.inProgressTopics(), s.notStartedTopics(),
                s.averageMastery(), s.completionPercentage(),
                progress.weakTopics(userId, PREVIEW), progress.dueTopics(userId, PREVIEW),
                tasks.getTodaysTasks(userId), tasks.upcoming(userId, PREVIEW));
    }
}
