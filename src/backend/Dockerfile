# Use a Python base image with the desired version
FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    g++ \
    libsndfile1 \
    ffmpeg \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements file
COPY src/backend/requirements.txt ./requirements.txt

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the application code
COPY src/backend/ .

# Expose the port for the backend server
EXPOSE 5001

# Set environment variables
ENV HOST=0.0.0.0
ENV PORT=5001
ENV DEPLOYMENT_IP=217.16.188.26

# Command to run the application
CMD ["python", "main.py"]