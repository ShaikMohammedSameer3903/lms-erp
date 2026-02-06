# Use the official Maven image with Java 17
FROM maven:3.9.6-eclipse-temurin-17 AS build
WORKDIR /app

# First, copy just the POM file to leverage Docker cache
COPY pom.xml .

# Copy all source files
COPY . .

# Build the application
RUN mvn clean package -DskipTests

# Use a smaller JRE image for the final container
FROM eclipse-temurin:17-jre
WORKDIR /app

# Copy the JAR file from the build stage
COPY --from=build /app/lms-erp-api/target/*.jar app.jar

# Create necessary directories
RUN mkdir -p /app/uploads/materials /app/uploads/submissions /app/uploads/documents

# Expose the port your app runs on
EXPOSE 8080

# Command to run the application
ENTRYPOINT ["java", "-jar", "app.jar"]
