package com.gitdemo.todoapi.model;

import java.util.ArrayList;
import java.util.List;

public class ChatSession {

    private String id;
    private String title;
    private List<ChatMessage> messages;
    private long createdAt;
    private long updatedAt;

    public ChatSession() {
        this.messages = new ArrayList<>();
    }

    public ChatSession(String id, String title, List<ChatMessage> messages, long createdAt, long updatedAt) {
        this.id = id;
        this.title = title;
        this.messages = messages != null ? messages : new ArrayList<>();
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public List<ChatMessage> getMessages() {
        return messages;
    }

    public void setMessages(List<ChatMessage> messages) {
        this.messages = messages != null ? messages : new ArrayList<>();
    }

    public long getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(long createdAt) {
        this.createdAt = createdAt;
    }

    public long getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(long updatedAt) {
        this.updatedAt = updatedAt;
    }
}