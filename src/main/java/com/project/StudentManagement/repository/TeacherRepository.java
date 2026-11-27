package com.project.StudentManagement.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.project.StudentManagement.model.Teacher;

import java.util.Optional;

public interface TeacherRepository extends JpaRepository<Teacher, Long> {
    Optional<Teacher> findByUsername(String username);
    Boolean existsByUsername(String username);

    Optional<Teacher> findByPhone(String phone);
boolean existsByPhone(String phone);
}
