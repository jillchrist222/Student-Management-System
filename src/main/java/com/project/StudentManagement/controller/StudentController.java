package com.project.StudentManagement.controller;

import com.project.StudentManagement.model.Student;
import com.project.StudentManagement.repository.StudentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/students")
@CrossOrigin
public class StudentController {

    private final StudentRepository studentRepository;

    public StudentController(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    // Handles GET /api/students (with optional studentClass and section filters)
    @GetMapping
    public ResponseEntity<List<Student>> getStudents(
            @RequestParam(required = false) Integer studentClass,
            @RequestParam(required = false) String section) {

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

        return ResponseEntity.ok(students);
    }

    // Handles POST /api/students (Add Student)
    @PostMapping
    public ResponseEntity<Student> addStudent(@RequestBody Student student) {
        student.setId(null); // Ensure JPA creates a new record instead of overwriting
        Student savedStudent = studentRepository.save(student);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedStudent);
    }

    // Handles PUT /api/students/{id} (Update Student)
    @PutMapping("/{id}")
    public ResponseEntity<Student> updateStudent(@PathVariable Long id, @RequestBody Student studentDetails) {
        return studentRepository.findById(id).map(student -> {
            student.setName(studentDetails.getName());
            student.setStudentClass(studentDetails.getStudentClass());
            student.setSection(studentDetails.getSection());
            student.setParentMobile(studentDetails.getParentMobile());
            return ResponseEntity.ok(studentRepository.save(student));
        }).orElse(ResponseEntity.notFound().build());
    }

    // Handles DELETE /api/students/{id} (Delete Student)
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteStudent(@PathVariable Long id) {
        return studentRepository.findById(id).map(student -> {
            studentRepository.delete(student);
            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }
}