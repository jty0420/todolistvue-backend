package com.gitdemo.todoapi.controller;

import com.gitdemo.todoapi.dto.ChatMessageInput;
import com.gitdemo.todoapi.dto.ChatSessionUpdate;
import com.gitdemo.todoapi.dto.ErrorResponse;
import com.gitdemo.todoapi.model.ChatSession;
import com.gitdemo.todoapi.service.ChatSessionService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/chats")
public class ChatController {

    private final ChatSessionService service;

    public ChatController(ChatSessionService service) {
        this.service = service;
    }

    @GetMapping
    public List<ChatSession> getAllSessions() throws IOException {
        return service.getAllSessions();
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getSession(@PathVariable String id) throws IOException {
        ChatSession session = service.getSession(id);
        if (session == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new ErrorResponse("session not found"));
        }
        return ResponseEntity.ok(session);
    }

    @PostMapping
    public ResponseEntity<ChatSession> createSession() throws IOException {
        ChatSession session = service.createSession();
        return ResponseEntity.status(HttpStatus.CREATED).body(session);
    }

    @PostMapping("/{id}/messages")
    public ResponseEntity<?> addMessage(@PathVariable String id, @RequestBody ChatMessageInput body) throws IOException {
        if (body.getRole() == null || (!"user".equals(body.getRole()) && !"assistant".equals(body.getRole()))) {
            return ResponseEntity.badRequest().body(new ErrorResponse("invalid role"));
        }
        if (body.getContent() == null || body.getContent().trim().isEmpty()) {
            return ResponseEntity.badRequest().body(new ErrorResponse("content is required"));
        }
        
        ChatSession session = service.addMessage(id, body.getRole(), body.getContent());
        if (session == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new ErrorResponse("session not found"));
        }
        return ResponseEntity.ok(session);
    }

    @PatchMapping("/{id}")
    public ResponseEntity<?> updateSession(@PathVariable String id, @RequestBody ChatSessionUpdate body) throws IOException {
        if (body.getTitle() == null || body.getTitle().trim().isEmpty()) {
            return ResponseEntity.badRequest().body(new ErrorResponse("title is required"));
        }
        
        ChatSession session = service.updateSession(id, body.getTitle());
        if (session == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new ErrorResponse("session not found"));
        }
        return ResponseEntity.ok(session);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteSession(@PathVariable String id) throws IOException {
        boolean ok = service.deleteSession(id);
        if (!ok) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new ErrorResponse("session not found"));
        }
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping
    public ResponseEntity<Void> clearAllSessions() throws IOException {
        service.clearAllSessions();
        return ResponseEntity.noContent().build();
    }
}