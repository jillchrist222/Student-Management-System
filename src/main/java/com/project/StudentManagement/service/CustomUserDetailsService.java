package com.project.StudentManagement.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;

import com.project.StudentManagement.model.Teacher;
import com.project.StudentManagement.repository.TeacherRepository;

import java.util.Collections;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    @Autowired
    private TeacherRepository teacherRepository;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        Teacher teacher = teacherRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("Teacher not found with username: " + username));

        return new org.springframework.security.core.userdetails.User(
                teacher.getUsername(),
                teacher.getPassword(),
                Collections.emptyList()
        );
    }
}
