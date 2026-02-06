package com.lms.erp.controller;

import com.lms.erp.model.Fee;
import com.lms.erp.service.FeeService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/fees")
@RequiredArgsConstructor
public class FeeController {

    private final FeeService feeService;

    @GetMapping
    @PreAuthorize("hasAnyRole('FINANCE','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<List<Fee>> list() {
        return ResponseEntity.ok(feeService.findAll());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('STUDENT','FINANCE','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<Fee> get(@PathVariable Long id) {
        return feeService.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('FINANCE','ADMIN','SUPER_ADMIN')")
    public ResponseEntity<Fee> create(@RequestBody Fee fee) {
        return ResponseEntity.ok(feeService.save(fee));
    }
}
