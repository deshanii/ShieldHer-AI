package com.hackathon.shieldher_ai.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class ThreatAnalysisRequest {

    @Size(max = 4000)
    private String content;

    @Size(max = 2_000_000)
    @Pattern(regexp = "/9j/[A-Za-z0-9+/]*={0,2}", message = "Screenshot must be base64-encoded JPEG")
    private String screenshot;

    @Size(max = 20)
    private String language;

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public String getScreenshot() {
        return screenshot;
    }

    public void setScreenshot(String screenshot) {
        this.screenshot = screenshot;
    }

    @AssertTrue(message = "Enter a message or attach a screenshot")
    public boolean isInputPresent() {
        return (content != null && !content.isBlank()) || (screenshot != null && !screenshot.isBlank());
    }

    public String getLanguage() {
        return language;
    }

    public void setLanguage(String language) {
        this.language = language;
    }
}
