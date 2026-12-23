package com.studysync.backend.studyplan;

import com.studysync.backend.academic.topic.TopicRepository;
import com.studysync.backend.common.exception.BadRequestException;
import com.studysync.backend.common.exception.ResourceNotFoundException;
import com.studysync.backend.studyplan.dto.CreateStudyTaskRequest;
import com.studysync.backend.studyplan.dto.StudyTaskResponse;
import com.studysync.backend.studyplan.dto.UpdateStudyTaskRequest;
import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class StudyTaskService {

    private static final List<TaskStatus> OPEN = List.of(TaskStatus.PENDING, TaskStatus.IN_PROGRESS);
    private static final int LIST_LIMIT = 100;

    private final StudyTaskRepository tasks;
    private final StudyPlanRepository plans;
    private final TopicRepository topics;
    private final Clock clock;

    public StudyTaskService(StudyTaskRepository tasks, StudyPlanRepository plans,
                            TopicRepository topics, Clock clock) {
        this.tasks = tasks;
        this.plans = plans;
        this.topics = topics;
        this.clock = clock;
    }

    @Transactional
    public StudyTaskResponse createTask(UUID userId, UUID planId, CreateStudyTaskRequest r) {
        StudyPlan plan = ownedPlan(userId, planId);
        check(plan, r.topicId(), r.scheduledDate());
        return StudyTaskResponse.from(tasks.save(new StudyTask(planId, r.topicId(), r.title().trim(),
                r.description(), r.scheduledDate(), r.estimatedMinutes())));
    }

    public List<StudyTaskResponse> getTasksByPlan(UUID userId, UUID planId) {
        ownedPlan(userId, planId);
        return map(tasks.findByStudyPlanIdOrderByScheduledDateAscTitleAsc(planId));
    }

    public StudyTaskResponse getTaskById(UUID userId, UUID taskId) {
        return StudyTaskResponse.from(ownedTask(userId, taskId));
    }

    @Transactional
    public StudyTaskResponse updateTask(UUID userId, UUID taskId, UpdateStudyTaskRequest r) {
        StudyTask task = ownedTask(userId, taskId);
        check(ownedPlan(userId, task.getStudyPlanId()), r.topicId(), r.scheduledDate());
        task.update(r.topicId(), r.title().trim(), r.description(), r.scheduledDate(), r.estimatedMinutes());
        return StudyTaskResponse.from(task);
    }

    @Transactional
    public void deleteTask(UUID userId, UUID taskId) {
        tasks.delete(ownedTask(userId, taskId));
    }

    @Transactional
    public StudyTaskResponse updateTaskStatus(UUID userId, UUID taskId, TaskStatus status) {
        StudyTask task = ownedTask(userId, taskId);
        task.setStatus(status);
        return StudyTaskResponse.from(task);
    }

    public List<StudyTaskResponse> getTasksForDate(UUID userId, LocalDate date) {
        return map(tasks.findForDate(userId, PlanStatus.ACTIVE, date));
    }

    public List<StudyTaskResponse> getTodaysTasks(UUID userId) {
        return getTasksForDate(userId, LocalDate.now(clock));
    }

    public List<StudyTaskResponse> getUpcomingTasks(UUID userId) {
        return upcoming(userId, LIST_LIMIT);
    }

    public List<StudyTaskResponse> upcoming(UUID userId, int limit) {
        return map(tasks.findUpcoming(userId, PlanStatus.ACTIVE, LocalDate.now(clock), OPEN,
                PageRequest.of(0, limit)));
    }

    public List<StudyTaskResponse> getOverdueTasks(UUID userId) {
        return map(tasks.findOverdue(userId, PlanStatus.ACTIVE, LocalDate.now(clock), OPEN,
                PageRequest.of(0, LIST_LIMIT)));
    }

    private void check(StudyPlan plan, UUID topicId, LocalDate date) {
        if (topicId != null && !topics.existsById(topicId)) {
            throw new ResourceNotFoundException("Topic not found");
        }
        if (date.isBefore(plan.getStartDate()) || date.isAfter(plan.getEndDate())) {
            throw new BadRequestException("scheduledDate must be within the plan's date range");
        }
    }

    private StudyPlan ownedPlan(UUID userId, UUID planId) {
        return plans.findByIdAndUserId(planId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Study plan not found"));
    }

    private StudyTask ownedTask(UUID userId, UUID taskId) {
        return tasks.findOwned(taskId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));
    }

    private static List<StudyTaskResponse> map(List<StudyTask> list) {
        return list.stream().map(StudyTaskResponse::from).toList();
    }
}
