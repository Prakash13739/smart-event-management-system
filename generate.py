import os
import textwrap

services = {
    "auth-service": 8081,
    "event-service": 8082,
    "booking-service": 8083,
    "payment-service": 8084,
    "notification-service": 8085,
    "analytics-service": 8086,
    "fraud-detection-service": 8087
}

base_dir = "d:/smart event management system"

def create_file(path, content):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w") as f:
        f.write(textwrap.dedent(content).strip() + "\n")

# 1. Generate Microservices
for service, port in services.items():
    pkg_name = service.replace("-", "")
    svc_dir = os.path.join(base_dir, service)
    db_name = "smarteventhub_" + service.split("-")[0]
    
    # pom.xml
    create_file(os.path.join(svc_dir, "pom.xml"), f"""
        <?xml version="1.0" encoding="UTF-8"?>
        <project xmlns="http://maven.apache.org/POM/4.0.0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
                 xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
            <modelVersion>4.0.0</modelVersion>
            <parent>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-starter-parent</artifactId>
                <version>3.2.3</version>
                <relativePath/>
            </parent>
            <groupId>com.smarteventhub</groupId>
            <artifactId>{service}</artifactId>
            <version>0.0.1-SNAPSHOT</version>
            <name>{service}</name>
            <properties>
                <java.version>21</java.version>
                <spring-cloud.version>2023.0.0</spring-cloud.version>
            </properties>
            <dependencies>
                <dependency>
                    <groupId>org.springframework.boot</groupId>
                    <artifactId>spring-boot-starter-web</artifactId>
                </dependency>
                <dependency>
                    <groupId>org.springframework.cloud</groupId>
                    <artifactId>spring-cloud-starter-netflix-eureka-client</artifactId>
                </dependency>
                <dependency>
                    <groupId>org.springframework.boot</groupId>
                    <artifactId>spring-boot-starter-data-jpa</artifactId>
                </dependency>
                <dependency>
                    <groupId>com.mysql</groupId>
                    <artifactId>mysql-connector-j</artifactId>
                    <scope>runtime</scope>
                </dependency>
                <dependency>
                    <groupId>org.springframework.boot</groupId>
                    <artifactId>spring-boot-starter-test</artifactId>
                    <scope>test</scope>
                </dependency>
            </dependencies>
            <dependencyManagement>
                <dependencies>
                    <dependency>
                        <groupId>org.springframework.cloud</groupId>
                        <artifactId>spring-cloud-dependencies</artifactId>
                        <version>${{spring-cloud.version}}</version>
                        <type>pom</type>
                        <scope>import</scope>
                    </dependency>
                </dependencies>
            </dependencyManagement>
            <build>
                <plugins>
                    <plugin>
                        <groupId>org.springframework.boot</groupId>
                        <artifactId>spring-boot-maven-plugin</artifactId>
                    </plugin>
                </plugins>
            </build>
        </project>
    """)

    # Application.java
    class_name = "".join(word.capitalize() for word in service.split("-")) + "Application"
    create_file(os.path.join(svc_dir, "src/main/java/com/smarteventhub", pkg_name, f"{class_name}.java"), f"""
        package com.smarteventhub.{pkg_name};

        import org.springframework.boot.SpringApplication;
        import org.springframework.boot.autoconfigure.SpringBootApplication;
        import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

        @SpringBootApplication
        @EnableDiscoveryClient
        public class {class_name} {{
            public static void main(String[] args) {{
                SpringApplication.run({class_name}.class, args);
            }}
        }}
    """)

    # application.yml
    create_file(os.path.join(svc_dir, "src/main/resources/application.yml"), f"""
        server:
          port: {port}

        spring:
          application:
            name: {service}
          datasource:
            url: jdbc:mysql://localhost:3306/{db_name}?createDatabaseIfNotExist=true
            username: root
            password: root
            driver-class-name: com.mysql.cj.jdbc.Driver
          jpa:
            hibernate:
              ddl-auto: update
            show-sql: true

        eureka:
          client:
            service-url:
              defaultZone: http://localhost:8761/eureka/
    """)

    # Dockerfile
    create_file(os.path.join(svc_dir, "Dockerfile"), f"""
        FROM maven:3.9.6-eclipse-temurin-21 AS builder
        WORKDIR /app
        COPY pom.xml .
        COPY src ./src
        RUN mvn clean package -DskipTests

        FROM eclipse-temurin:21-jre-alpine
        WORKDIR /app
        COPY --from=builder /app/target/*.jar app.jar
        EXPOSE {port}
        ENTRYPOINT ["java", "-jar", "app.jar"]
    """)

# 2. Update docker-compose.yml (Commented out to prevent duplicates)
# compose_services = []
# for service, port in services.items():
#     compose_services.append(...)
#
# with open(os.path.join(base_dir, "docker-compose.yml"), "a") as f:
#     f.write("\n" + "".join(compose_services))


# 3. Generate Frontend
frontend_dir = os.path.join(base_dir, "frontend")
create_file(os.path.join(frontend_dir, "index.html"), """
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Smart EventHub</title>
    <link rel="stylesheet" href="css/styles.css">
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
</head>
<body>
    <nav class="navbar">
        <div class="logo">Smart EventHub</div>
        <div class="nav-links">
            <a href="#home">Home</a>
            <a href="#events">Events</a>
            <a href="#dashboard">Dashboard</a>
            <a href="#login" class="btn">Login</a>
        </div>
    </nav>
    <main id="app">
        <section class="hero">
            <h1>Discover & Book Premium Events</h1>
            <p>Your one-stop platform for seamless event management and ticketing.</p>
        </section>
        <section id="events-list" class="events-grid">
            <!-- Events will be populated here -->
        </section>
    </main>
    <script src="js/app.js"></script>
</body>
</html>
""")

create_file(os.path.join(frontend_dir, "css/styles.css"), """
:root {
    --primary: #4F46E5;
    --primary-dark: #4338CA;
    --bg: #F9FAFB;
    --text: #111827;
}
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    font-family: 'Inter', system-ui, sans-serif;
}
body {
    background: var(--bg);
    color: var(--text);
}
.navbar {
    display: flex;
    justify-content: space-between;
    padding: 1rem 2rem;
    background: white;
    box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}
.logo { font-size: 1.5rem; font-weight: bold; color: var(--primary); }
.nav-links a { margin-left: 1rem; text-decoration: none; color: var(--text); }
.btn { background: var(--primary); color: white !important; padding: 0.5rem 1rem; border-radius: 4px; }
.hero { text-align: center; padding: 4rem 2rem; }
.hero h1 { font-size: 3rem; margin-bottom: 1rem; }
.events-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2rem; padding: 2rem; }
""")

create_file(os.path.join(frontend_dir, "js/app.js"), """
document.addEventListener('DOMContentLoaded', () => {
    console.log('Smart EventHub Initialized');
    fetchEvents();
});

async function fetchEvents() {
    try {
        // Assume API Gateway is running on 8080
        const response = await fetch('http://localhost:8080/api/events');
        if (response.ok) {
            const events = await response.json();
            renderEvents(events);
        } else {
            console.log("Using mock data for events as backend might not be ready");
            renderEvents([{title: "Tech Conference 2026", date: "Oct 15, 2026", venue: "Silicon Valley"}]);
        }
    } catch(err) {
        console.error("Error fetching events", err);
        renderEvents([{title: "Tech Conference 2026", date: "Oct 15, 2026", venue: "Silicon Valley"}]);
    }
}

function renderEvents(events) {
    const grid = document.getElementById('events-list');
    grid.innerHTML = events.map(e => `
        <div class="event-card" style="background: white; padding: 1.5rem; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
            <h3>${e.title}</h3>
            <p>${e.date} | ${e.venue}</p>
            <button class="btn" style="margin-top: 1rem; border:none; cursor:pointer;">Book Now</button>
        </div>
    `).join('');
}
""")

print("Project generation complete!")
