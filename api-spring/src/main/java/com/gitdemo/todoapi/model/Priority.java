package com.gitdemo.todoapi.model;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum Priority {
    LOW("low"),
    MEDIUM("medium"),
    HIGH("high");

    private final String value;

    Priority(String value) {
        this.value = value;
    }

    @JsonValue
    public String getValue() {
        return value;
    }

    @JsonCreator
    public static Priority fromJson(String raw) {
        if (raw == null) {
            return null;
        }
        for (Priority p : values()) {
            if (p.value.equals(raw)) {
                return p;
            }
        }
        return null;
    }
}
