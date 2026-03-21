package com.example.todobackend.controller;

import com.example.todobackend.dto.TaskDto;
import com.example.todobackend.entity.Task;
import com.example.todobackend.entity.User;
import com.example.todobackend.repository.TaskRepository;
import com.example.todobackend.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public TaskController(TaskRepository taskRepository, UserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    private User getAuthenticatedUser() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String email = ((UserDetails) principal).getUsername();
        return userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
    }

    @GetMapping
    public ResponseEntity<List<TaskDto>> getTasks() {
        User user = getAuthenticatedUser();
        List<Task> tasks = taskRepository.findByUserOrderByCreatedAtDesc(user);
        List<TaskDto> dtos = tasks.stream().map(this::mapToDto).collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @PostMapping
    public ResponseEntity<TaskDto> createTask(@RequestBody TaskDto taskDto) {
        User user = getAuthenticatedUser();
        Task task = new Task();
        task.setTitle(taskDto.getTitle());
        task.setCompleted(taskDto.isCompleted());
        task.setUser(user);
        
        Task savedTask = taskRepository.save(task);

        // Add Notification Microservice Call
        try {
            org.springframework.http.client.SimpleClientHttpRequestFactory factory = new org.springframework.http.client.SimpleClientHttpRequestFactory();
            factory.setConnectTimeout(2000);
            factory.setReadTimeout(2000);
            org.springframework.web.client.RestTemplate restTemplate = new org.springframework.web.client.RestTemplate(factory);
            String notificationUrl = "http://notification-service:5000/send";
            java.util.Map<String, String> request = new java.util.HashMap<>();
            request.put("message", "User " + user.getEmail() + " added task: " + task.getTitle());
            restTemplate.postForObject(notificationUrl, request, String.class);
            System.out.println("Sent notification request successfully!");
        } catch (Exception e) {
            System.out.println("Failed to send notification: " + e.getMessage());
        }

        return ResponseEntity.ok(mapToDto(savedTask));
    }

    @PutMapping("/{id}/toggle")
    public ResponseEntity<TaskDto> toggleTaskCompletion(@PathVariable Long id) {
        User user = getAuthenticatedUser();
        Task task = taskRepository.findById(id).orElseThrow(() -> new RuntimeException("Task not found"));
        
        if (!task.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403).build();
        }
        
        task.setCompleted(!task.isCompleted());
        Task updatedTask = taskRepository.save(task);
        return ResponseEntity.ok(mapToDto(updatedTask));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteTask(@PathVariable Long id) {
        User user = getAuthenticatedUser();
        Task task = taskRepository.findById(id).orElseThrow(() -> new RuntimeException("Task not found"));
        
        if (!task.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403).build();
        }
        
        taskRepository.delete(task);
        return ResponseEntity.ok().build();
    }

    private TaskDto mapToDto(Task task) {
        TaskDto dto = new TaskDto();
        dto.setId(task.getId());
        dto.setTitle(task.getTitle());
        dto.setCompleted(task.isCompleted());
        return dto;
    }
}
