package com.project.StudentManagement.model;


import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "students")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Student {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(name = "student_class", nullable = false)
    private Integer studentClass; // 1 to 10

    @Column(nullable = false)
    private String section; // A, B, C

    @Column(name = "parent_mobile", nullable = false)
    private String parentMobile;
}
