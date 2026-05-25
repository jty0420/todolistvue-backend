package com.gitdemo.todoapi.dto;

public class ChatSessionUpdate {

    private String title;

    public ChatSessionUpdate() {
    }

    public ChatSessionUpdate(String title) {
        this.title = title;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }
}