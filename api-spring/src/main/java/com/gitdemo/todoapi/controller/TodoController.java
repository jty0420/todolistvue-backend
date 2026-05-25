package com.gitdemo.todoapi.controller;

import com.gitdemo.todoapi.dto.ClearCompletedResponse;
import com.gitdemo.todoapi.dto.ErrorResponse;
import com.gitdemo.todoapi.dto.TodoInput;
import com.gitdemo.todoapi.dto.TodoUpdate;
import com.gitdemo.todoapi.model.Priority;
import com.gitdemo.todoapi.model.Todo;
import com.gitdemo.todoapi.service.TodoStoreService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/todos")
public class TodoController {

    private final TodoStoreService store;

    public TodoController(TodoStoreService store) {
        this.store = store;
    }

    @GetMapping
    public List<Todo> list() throws IOException {
        return store.listTodos();
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody TodoInput body) throws IOException {
        if (body.getTitle() == null || body.getTitle().trim().isEmpty()) {
            return ResponseEntity.badRequest().body(new ErrorResponse("title is required"));
        }
        if (body.getPriority() == null) {
            return ResponseEntity.badRequest().body(new ErrorResponse("invalid priority"));
        }
        TodoInput input = new TodoInput();
        input.setTitle(body.getTitle());
        input.setPriority(body.getPriority());
        input.setDueDate(body.getDueDate());
        Todo todo = store.createTodo(input);
        return ResponseEntity.status(HttpStatus.CREATED).body(todo);
    }

    @PatchMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable String id, @RequestBody Map<String, Object> body)
            throws IOException {
        TodoUpdate updates = new TodoUpdate();

        if (body.containsKey("title")) {
            Object title = body.get("title");
            if (!(title instanceof String) || ((String) title).trim().isEmpty()) {
                return ResponseEntity.badRequest().body(new ErrorResponse("invalid title"));
            }
            updates.setTitle((String) title);
        }
        if (body.containsKey("completed")) {
            Object completed = body.get("completed");
            if (!(completed instanceof Boolean)) {
                return ResponseEntity.badRequest().body(new ErrorResponse("invalid completed"));
            }
            updates.setCompleted((Boolean) completed);
        }
        if (body.containsKey("priority")) {
            Object priority = body.get("priority");
            if (!(priority instanceof String)) {
                return ResponseEntity.badRequest().body(new ErrorResponse("invalid priority"));
            }
            Priority parsed = Priority.fromJson((String) priority);
            if (parsed == null) {
                return ResponseEntity.badRequest().body(new ErrorResponse("invalid priority"));
            }
            updates.setPriority(parsed);
        }
        if (body.containsKey("dueDate")) {
            Object dueDate = body.get("dueDate");
            if (dueDate == null || dueDate instanceof String) {
                updates.setDueDate((String) dueDate);
            } else {
                updates.setDueDate(null);
            }
        }

        Todo todo = store.updateTodo(id, updates);
        if (todo == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new ErrorResponse("todo not found"));
        }
        return ResponseEntity.ok(todo);
    }

    @DeleteMapping("/completed")
    public ClearCompletedResponse clearCompleted() throws IOException {
        int removed = store.clearCompleted();
        return new ClearCompletedResponse(removed);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable String id) throws IOException {
        boolean ok = store.deleteTodo(id);
        if (!ok) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new ErrorResponse("todo not found"));
        }
        return ResponseEntity.noContent().build();
    }
}
