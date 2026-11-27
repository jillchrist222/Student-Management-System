package com.project.StudentManagement.service;

import com.project.StudentManagement.model.Student;
import com.project.StudentManagement.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class StudentService {

    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    public List<Student> getStudents(Integer studentClass, String section) {
        List<Student> students = studentRepository.findAll();

        if (studentClass != null) {
            students = students.stream()
                    .filter(s -> studentClass.equals(s.getStudentClass()))
                    .toList();
        }

        if (section != null && !section.isBlank()) {
            students = students.stream()
                    .filter(s -> section.equalsIgnoreCase(s.getSection()))
                    .toList();
        }

        return students;
    }

    public Student addStudent(Student student) {
        student.setId(null);
        if (student.getName() != null) {
            student.setName(student.getName().trim());
        }
        if (student.getSection() != null) {
            student.setSection(student.getSection().trim().toUpperCase());
        }
        if (student.getParentMobile() != null) {
            student.setParentMobile(student.getParentMobile().trim());
        }
        return studentRepository.save(student);
    }

    public Optional<Student> updateStudent(Long id, Student studentDetails) {
        return studentRepository.findById(id).map(student -> {
            student.setName(studentDetails.getName() != null ? studentDetails.getName().trim() : null);
            student.setStudentClass(studentDetails.getStudentClass());
            student.setSection(studentDetails.getSection() != null ? studentDetails.getSection().trim().toUpperCase() : null);
            student.setParentMobile(studentDetails.getParentMobile() != null ? studentDetails.getParentMobile().trim() : null);
            return studentRepository.save(student);
        });
    }

    public boolean deleteStudent(Long id) {
        return studentRepository.findById(id).map(student -> {
            studentRepository.delete(student);
            return true;
        }).orElse(false);
    }
}