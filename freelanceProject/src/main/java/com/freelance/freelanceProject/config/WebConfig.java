package com.freelance.freelanceProject.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.*;
import java.io.File;
import java.nio.file.Paths;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {

        // ✅ Même chemin que ProfileService.UPLOAD_DIR
        String uploadPath = Paths.get(
                System.getProperty("user.dir"),
                "src", "main", "resources", "static", "uploads"
        ).toAbsolutePath().toUri().toString() + "/";

        System.out.println("📁 WebConfig path : " + uploadPath);
        System.out.println("📁 Dossier existe : " + new File(
                System.getProperty("user.dir")
                        + File.separator + "src"
                        + File.separator + "main"
                        + File.separator + "resources"
                        + File.separator + "static"
                        + File.separator + "uploads"
        ).exists());

        registry.addResourceHandler("/uploads/**")
                .addResourceLocations(uploadPath);
    }
}