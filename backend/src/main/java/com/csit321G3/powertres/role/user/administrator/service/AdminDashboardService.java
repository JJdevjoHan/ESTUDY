package com.csit321G3.powertres.role.user.administrator.service;

import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.csit321G3.powertres.attempt.entity.AttemptEntity;
import com.csit321G3.powertres.attempt.repository.AttemptRepository;
import com.csit321G3.powertres.material.repository.LearningMaterialRepository;
import com.csit321G3.powertres.question.repository.QuestionRepository;
import com.csit321G3.powertres.role.user.UserProfile;
import com.csit321G3.powertres.role.user.UserRepository;
import com.csit321G3.powertres.role.user.administrator.dto.AdminDashboardResponse;
import com.csit321G3.powertres.role.user.administrator.dto.AdminDashboardResponse.RecentAttempt;
import com.csit321G3.powertres.role.user.administrator.dto.AdminDashboardResponse.SubjectScore;
import com.csit321G3.powertres.role.user.administrator.dto.AdminDashboardResponse.Totals;
import com.csit321G3.powertres.role.user.administrator.dto.AdminUserResponse;
import com.csit321G3.powertres.role.user.administrator.entity.AdminEntity;
import com.csit321G3.powertres.role.user.administrator.repository.AdminRepository;
import com.csit321G3.powertres.role.user.student.entity.StudentEntity;
import com.csit321G3.powertres.role.user.student.repository.StudentRepository;
import com.csit321G3.powertres.role.user.teacher.entity.TeacherEntity;
import com.csit321G3.powertres.role.user.teacher.repository.TeacherRepository;

@Service
public class AdminDashboardService {

    private final UserRepository users;
    private final StudentRepository students;
    private final TeacherRepository teachers;
    private final AdminRepository admins;
    private final AttemptRepository attempts;
    private final QuestionRepository questions;
    private final LearningMaterialRepository materials;

    public AdminDashboardService(UserRepository users, StudentRepository students, TeacherRepository teachers,
            AdminRepository admins, AttemptRepository attempts, QuestionRepository questions,
            LearningMaterialRepository materials) {
        this.users = users;
        this.students = students;
        this.teachers = teachers;
        this.admins = admins;
        this.attempts = attempts;
        this.questions = questions;
        this.materials = materials;
    }

    @Transactional(readOnly = true)
    public AdminDashboardResponse getDashboard() {
        Double avg = attempts.findAverageScore();
        Totals totals = new Totals(
                students.count(),
                teachers.count(),
                admins.count(),
                attempts.count(),
                questions.count(),
                materials.count(),
                round(avg == null ? 0 : avg));

        List<SubjectScore> subjects = attempts.findSubjectAverages().stream()
                .map(row -> new SubjectScore(
                        (String) row[0],
                        round(((Number) row[1]).doubleValue()),
                        ((Number) row[2]).longValue()))
                .toList();

        List<RecentAttempt> recent = attempts.findTop8ByOrderByDateTakenDesc().stream()
                .map(this::toRecentAttempt)
                .toList();

        return new AdminDashboardResponse(totals, subjects, recent);
    }

    @Transactional(readOnly = true)
    public List<AdminUserResponse> getUsers() {
        Map<Long, StudentEntity> studentByUser = new HashMap<>();
        students.findAll().forEach(s -> studentByUser.put(s.getUser().getUserID(), s));
        Map<Long, TeacherEntity> teacherByUser = new HashMap<>();
        teachers.findAll().forEach(t -> teacherByUser.put(t.getUser().getUserID(), t));
        Map<Long, AdminEntity> adminByUser = new HashMap<>();
        admins.findAll().forEach(a -> adminByUser.put(a.getUser().getUserID(), a));

        return users.findAll().stream()
                .map(u -> toUserRow(u, studentByUser, teacherByUser, adminByUser))
                .sorted(Comparator.comparing(AdminUserResponse::createdAt,
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .toList();
    }

    private AdminUserResponse toUserRow(UserProfile u, Map<Long, StudentEntity> studentByUser,
            Map<Long, TeacherEntity> teacherByUser, Map<Long, AdminEntity> adminByUser) {
        String role = u.getRole() == null ? "" : u.getRole().getRoleName().toLowerCase();
        String name = u.getUsername();
        String detail = "";

        switch (role) {
            case "student" -> {
                StudentEntity s = studentByUser.get(u.getUserID());
                if (s != null) {
                    name = join(s.getFirstName(), s.getLastName());
                    detail = joinDetail(s.getYearLevel() == null ? null : "Year " + s.getYearLevel(), s.getSection());
                }
            }
            case "teacher" -> {
                TeacherEntity t = teacherByUser.get(u.getUserID());
                if (t != null) {
                    name = join(t.getFirstName(), t.getLastName());
                    detail = t.getDepartment() == null ? "" : t.getDepartment();
                }
            }
            case "admin" -> {
                AdminEntity a = adminByUser.get(u.getUserID());
                if (a != null) {
                    name = join(a.getFname(), a.getLname());
                    detail = a.getAccesslevel() == null ? "" : a.getAccesslevel();
                }
            }
            default -> {
            }
        }
        return new AdminUserResponse(u.getUserID(), role, u.getUsername(), name, u.getEmail(), detail,
                u.getCreatedAt());
    }

    private RecentAttempt toRecentAttempt(AttemptEntity a) {
        StudentEntity s = a.getStudent();
        return new RecentAttempt(a.getAttemptId(), join(s.getFirstName(), s.getLastName()), a.getSubject(),
                a.getCorrect(), a.getTotal(), a.getScore(), a.getStatus(), a.getDateTaken());
    }

    private String join(String first, String last) {
        return ((first == null ? "" : first) + " " + (last == null ? "" : last)).trim();
    }

    private String joinDetail(String a, String b) {
        StringBuilder sb = new StringBuilder();
        if (a != null && !a.isBlank()) sb.append(a);
        if (b != null && !b.isBlank()) sb.append(sb.length() > 0 ? " · " : "").append(b);
        return sb.toString();
    }

    private double round(double value) {
        return Math.round(value * 10.0) / 10.0;
    }
}
