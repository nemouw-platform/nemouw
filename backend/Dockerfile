# ---- Dev stage (Maven + JDK, the target docker compose uses) ----
FROM maven:3.9-eclipse-temurin-25 AS dev
WORKDIR /app
COPY pom.xml ./
RUN --mount=type=cache,target=/root/.m2 mvn dependency:go-offline -B


# ---- Build stage ----
FROM dev AS build
COPY src ./src
RUN --mount=type=cache,target=/root/.m2 mvn package -Dmaven.test.skip=true -B


# ---- Extract layers ----
# Splits the jar into layers (dependencies, loader, snapshot dependencies, application) for Docker caching.
FROM eclipse-temurin:25-jdk-jammy AS extract
WORKDIR /extract
COPY --from=build /app/target/*.jar application.jar
RUN java -Djarmode=tools -jar application.jar extract --layers --destination extracted


# ---- Migrations (one-shot container run by docker-compose.prod.yml) ----
FROM flyway/flyway:11-alpine AS migrate
COPY src/main/resources/db/migration /flyway/sql


# ---- Runtime stage ----
FROM eclipse-temurin:25-jre-noble AS runtime
WORKDIR /app

RUN groupadd -r -g 10001 app && useradd -r -u 10001 -g app -M -s /usr/sbin/nologin app

# One COPY per layer: Docker keeps the first three cached and only re-copies the application layer on code changes
COPY --from=extract /extract/extracted/dependencies/ ./
COPY --from=extract /extract/extracted/spring-boot-loader/ ./
COPY --from=extract /extract/extracted/snapshot-dependencies/ ./
COPY --from=extract /extract/extracted/application/ ./

# Run as a non-root user
USER 10001:10001
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=120s --retries=3 \
  CMD bash -c 'exec 3<>/dev/tcp/127.0.0.1/8081 && printf "GET /actuator/health/readiness HTTP/1.0\r\n\r\n" >&3 && grep -q UP <&3'
ENTRYPOINT ["java", "--enable-native-access=ALL-UNNAMED", "-jar", "application.jar"]