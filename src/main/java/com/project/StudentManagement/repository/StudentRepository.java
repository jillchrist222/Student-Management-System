package com.project.StudentManagement.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.project.StudentManagement.model.Student;

import java.util.List;

public interface StudentRepository extends JpaRepository<Student, Long> {
    List<Student> findByStudentClass(Integer studentClass);
    List<Student> findByStudentClassAndSection(Integer studentClass, String section);
}
