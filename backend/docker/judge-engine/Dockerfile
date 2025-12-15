# Multi-stage Dockerfile for Code Judge Engine
# This creates a secure, isolated environment for code execution

# Stage 1: Base image with multiple language support
FROM ubuntu:20.04

# Prevent interactive prompts during package installation
ENV DEBIAN_FRONTEND=noninteractive

# Install system dependencies and language compilers/interpreters
RUN apt-get update && apt-get install -y \
    # C++ compiler
    g++ \
    # Python interpreter
    python3 \
    python3-pip \
    # Java runtime and compiler
    openjdk-11-jdk \
    # Node.js runtime
    nodejs \
    npm \
    # System utilities
    coreutils \
    time \
    # Security tools
    sudo \
    && rm -rf /var/lib/apt/lists/*

# Create a non-root user for security
RUN useradd -m -s /bin/bash judge && \
    echo "judge ALL=(ALL) NOPASSWD: /usr/bin/time" >> /etc/sudoers

# Set up working directory
WORKDIR /app

# Create directories with proper permissions
RUN mkdir -p /app/input /app/output /app/code && \
    chown -R judge:judge /app

# Copy execution scripts
COPY scripts/ /app/scripts/
RUN chmod +x /app/scripts/*.sh && \
    chown -R judge:judge /app/scripts

# Switch to non-root user
USER judge

# Set environment variables
ENV PATH="/app/scripts:$PATH"
ENV PYTHONUNBUFFERED=1
ENV JAVA_OPTS="-Xmx128m"

# Default command
CMD ["/bin/bash"]

# Security configurations:
# - No network access (configured at runtime)
# - Read-only filesystem (configured at runtime)
# - Memory limits (configured at runtime)
# - CPU limits (configured at runtime)
# - Non-root user execution
# - Minimal attack surface with only necessary packages
