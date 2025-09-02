# Stage 1: Build the React application
FROM node:20-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application code
COPY . .

# Run the build command and check if the build directory is created
RUN npm run build && test -d build || { echo "Build directory not found"; exit 1; }

# Stage 2: Serve the built application
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy the build output from the builder stage
COPY --from=builder /app/build ./build

# Install serve to serve the static files
RUN npm install -g serve

# Expose the port the app runs on
EXPOSE 3010

# Command to serve the app
CMD ["serve", "-s", "build", "-l", "3010"]