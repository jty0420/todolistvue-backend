package com.gitdemo.todoapi.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.gitdemo.todoapi.model.ChatMessage;
import com.gitdemo.todoapi.model.ChatSession;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
public class ChatSessionService {

    private final ObjectMapper objectMapper;
    private final Path dataFile;

    public ChatSessionService(ObjectMapper objectMapper, @Value("${chat.data-file:data/chats.json}") String dataFile) {
        this.objectMapper = objectMapper;
        Path path = Path.of(dataFile);
        if (!path.isAbsolute()) {
            path = Path.of(System.getProperty("user.dir")).resolve(path);
        }
        this.dataFile = path;
    }

    public List<ChatSession> getAllSessions() throws IOException {
        List<ChatSession> sessions = loadSessions();
        sessions.sort(Comparator.comparingLong(ChatSession::getUpdatedAt).reversed());
        return sessions;
    }

    public ChatSession getSession(String id) throws IOException {
        List<ChatSession> sessions = loadSessions();
        return sessions.stream().filter(s -> s.getId().equals(id)).findFirst().orElse(null);
    }

    public ChatSession createSession() throws IOException {
        List<ChatSession> sessions = loadSessions();
        long now = System.currentTimeMillis();
        ChatSession session = new ChatSession(
                UUID.randomUUID().toString(),
                "新对话",
                new ArrayList<>(),
                now,
                now
        );
        sessions.add(0, session);
        persist(sessions);
        return session;
    }

    public ChatSession addMessage(String sessionId, String role, String content) throws IOException {
        List<ChatSession> sessions = loadSessions();
        ChatSession session = sessions.stream().filter(s -> s.getId().equals(sessionId)).findFirst().orElse(null);
        
        if (session == null) {
            return null;
        }

        ChatMessage message = new ChatMessage(role, content);
        session.getMessages().add(message);
        session.setUpdatedAt(System.currentTimeMillis());

        if (session.getMessages().size() == 1 && "user".equals(role)) {
            String title = content.length() > 30 ? content.substring(0, 30) + "..." : content;
            session.setTitle(title);
        }

        persist(sessions);
        return session;
    }

    public ChatSession updateSession(String sessionId, String title) throws IOException {
        List<ChatSession> sessions = loadSessions();
        ChatSession session = sessions.stream().filter(s -> s.getId().equals(sessionId)).findFirst().orElse(null);
        
        if (session == null) {
            return null;
        }

        session.setTitle(title);
        session.setUpdatedAt(System.currentTimeMillis());
        persist(sessions);
        return session;
    }

    public boolean deleteSession(String sessionId) throws IOException {
        List<ChatSession> sessions = loadSessions();
        int before = sessions.size();
        sessions.removeIf(s -> s.getId().equals(sessionId));
        if (sessions.size() == before) {
            return false;
        }
        persist(sessions);
        return true;
    }

    public void clearAllSessions() throws IOException {
        persist(new ArrayList<>());
    }

    private List<ChatSession> loadSessions() throws IOException {
        Files.createDirectories(dataFile.getParent());
        if (!Files.exists(dataFile)) {
            persist(List.of());
            return new ArrayList<>();
        }
        byte[] bytes = Files.readAllBytes(dataFile);
        if (bytes.length == 0) {
            return new ArrayList<>();
        }
        return objectMapper.readValue(bytes, new TypeReference<List<ChatSession>>() {});
    }

    private void persist(List<ChatSession> sessions) throws IOException {
        Files.createDirectories(dataFile.getParent());
        objectMapper.writerWithDefaultPrettyPrinter().writeValue(dataFile.toFile(), sessions);
    }
}