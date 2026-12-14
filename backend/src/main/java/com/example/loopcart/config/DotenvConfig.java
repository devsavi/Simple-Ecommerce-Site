package com.example.loopcart.config;

import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DotenvConfig {

    static {
        // Load .env file at application startup
        Dotenv dotenv = Dotenv.configure()
                .ignoreIfMissing()
                .load();

        // Set system properties from .env file
        if (dotenv.get("DB_PASSWORD") != null) {
            System.setProperty("DB_PASSWORD", dotenv.get("DB_PASSWORD"));
        }
        if (dotenv.get("EMAIL_APP_PASSWORD") != null) {
            System.setProperty("EMAIL_APP_PASSWORD", dotenv.get("EMAIL_APP_PASSWORD"));
        }
        if (dotenv.get("EMAIL_USERNAME") != null) {
            System.setProperty("EMAIL_USERNAME", dotenv.get("EMAIL_USERNAME"));
        }
    }
}