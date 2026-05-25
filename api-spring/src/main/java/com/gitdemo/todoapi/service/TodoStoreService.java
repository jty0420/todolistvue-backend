package com.gitdemo.todoapi.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.gitdemo.todoapi.dto.TodoInput;
import com.gitdemo.todoapi.dto.TodoUpdate;
import com.gitdemo.todoapi.model.Todo;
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
public class TodoStoreService {

    private final ObjectMapper objectMapper;
    private final Path dataFile;

    public TodoStoreService(ObjectMapper objectMapper, @Value("${todo.data-file:data/todos.json}") String dataFile) {
        this.objectMapper = objectMapper;
        Path path = Path.of(dataFile);
        if (!path.isAbsolute()) {
            path = Path.of(System.getProperty("user.dir")).resolve(path);
        }
        this.dataFile = path;
    }

    public List<Todo> listTodos() throws IOException {
        List<Todo> todos = loadTodos();
        todos.sort(Comparator.comparingLong(Todo::getCreatedAt).reversed());
        return todos;
    }

    public Todo createTodo(TodoInput input) throws IOException {
        List<Todo> todos = loadTodos();
        Todo todo = new Todo(
                UUID.randomUUID().toString(),
                input.getTitle().trim(),
                false,
                input.getPriority(),
                input.getDueDate(),
                System.currentTimeMillis()
        );
        todos.add(0, todo);
        persist(todos);
        return todo;
    }

    public Todo updateTodo(String id, TodoUpdate updates) throws IOException {
        List<Todo> todos = loadTodos();
        int index = -1;
        for (int i = 0; i < todos.size(); i++) {
            if (todos.get(i).getId().equals(id)) {
                index = i;
                break;
            }
        }
        if (index == -1) {
            return null;
        }

        Todo current = todos.get(index);
        String title = updates.getTitle() != null ? updates.getTitle().trim() : current.getTitle();
        if (title.isEmpty()) {
            return null;
        }

        Todo updated = new Todo(
                current.getId(),
                title,
                updates.getCompleted() != null ? updates.getCompleted() : current.isCompleted(),
                updates.getPriority() != null ? updates.getPriority() : current.getPriority(),
                updates.getDueDate() != null ? updates.getDueDate() : current.getDueDate(),
                current.getCreatedAt()
        );
        todos.set(index, updated);
        persist(todos);
        return updated;
    }

    public boolean deleteTodo(String id) throws IOException {
        List<Todo> todos = loadTodos();
        int before = todos.size();
        todos.removeIf(t -> t.getId().equals(id));
        if (todos.size() == before) {
            return false;
        }
        persist(todos);
        return true;
    }

    public int clearCompleted() throws IOException {
        List<Todo> todos = loadTodos();
        int before = todos.size();
        todos.removeIf(Todo::isCompleted);
        int removed = before - todos.size();
        persist(todos);
        return removed;
    }

    private List<Todo> loadTodos() throws IOException {
        Files.createDirectories(dataFile.getParent());
        if (!Files.exists(dataFile)) {
            persist(List.of());
            return new ArrayList<>();
        }
        byte[] bytes = Files.readAllBytes(dataFile);
        if (bytes.length == 0) {
            return new ArrayList<>();
        }
        return objectMapper.readValue(bytes, new TypeReference<List<Todo>>() {});
    }

    private void persist(List<Todo> todos) throws IOException {
        Files.createDirectories(dataFile.getParent());
        objectMapper.writerWithDefaultPrettyPrinter().writeValue(dataFile.toFile(), todos);
    }
}
