package com.hackathon.shieldher_ai.controller;

import com.hackathon.shieldher_ai.dto.ThreatAnalysisRequest;
import com.hackathon.shieldher_ai.dto.ThreatAnalysisResponse;
import com.hackathon.shieldher_ai.entity.Helpline;
import com.hackathon.shieldher_ai.entity.SandboxScenario;
import com.hackathon.shieldher_ai.repository.HelplineRepository;
import com.hackathon.shieldher_ai.repository.SandboxScenarioRepository;
import com.hackathon.shieldher_ai.repository.ThreatAnalyticRepository;
import com.hackathon.shieldher_ai.service.GeminiThreatService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.time.Duration;
import java.util.ArrayDeque;
import java.util.Deque;

@RestController
@RequestMapping("/api/v1")
public class ShieldHerController {

    private final GeminiThreatService geminiThreatService;
    private final HelplineRepository helplineRepository;
    private final SandboxScenarioRepository sandboxScenarioRepository;
    private final ThreatAnalyticRepository threatAnalyticRepository;
    private final int scansPerMinute;
    private final Deque<Long> scanAttempts = new ArrayDeque<>();

    public ShieldHerController(
            GeminiThreatService geminiThreatService,
            HelplineRepository helplineRepository,
            SandboxScenarioRepository sandboxScenarioRepository,
            ThreatAnalyticRepository threatAnalyticRepository,
            @Value("${shieldher.scan.requests-per-minute:30}") int scansPerMinute
    ) {
        this.geminiThreatService = geminiThreatService;
        this.helplineRepository = helplineRepository;
        this.sandboxScenarioRepository = sandboxScenarioRepository;
        this.threatAnalyticRepository = threatAnalyticRepository;
        this.scansPerMinute = Math.max(1, scansPerMinute);
    }

    @PostMapping("/threat/analyze")
    public ResponseEntity<ThreatAnalysisResponse> analyzeThreat(
            @Valid @RequestBody ThreatAnalysisRequest request
    ) {
        if (!reserveScan()) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .header("Retry-After", "60").build();
        }
        ThreatAnalysisResponse response = geminiThreatService.analyzeThreat(request);
        return ResponseEntity.ok(response);
    }

    private synchronized boolean reserveScan() {
        long now = System.nanoTime();
        long minute = Duration.ofMinutes(1).toNanos();
        while (!scanAttempts.isEmpty() && now - scanAttempts.getFirst() >= minute) {
            scanAttempts.removeFirst();
        }
        if (scanAttempts.size() >= scansPerMinute) return false;
        scanAttempts.addLast(now);
        return true;
    }

    @GetMapping("/helplines")
    public ResponseEntity<List<Helpline>> getHelplines(
            @RequestParam(defaultValue = "ALL") String country
    ) {
        if ("ALL".equalsIgnoreCase(country.trim())) {
            return ResponseEntity.ok(helplineRepository.findAll());
        }
        return ResponseEntity.ok(helplineRepository.findByCountryIgnoreCase(country.trim()));
    }

    @GetMapping("/scenarios")
    public ResponseEntity<List<SandboxScenario>> getScenarios() {
        return ResponseEntity.ok(sandboxScenarioRepository.findAll());
    }

    @GetMapping("/analytics/summary")
    public ResponseEntity<Map<String, Long>> getAnalyticsSummary() {
        long totalScans = threatAnalyticRepository.count();
        return ResponseEntity.ok(Map.of("totalScans", totalScans));
    }
}
