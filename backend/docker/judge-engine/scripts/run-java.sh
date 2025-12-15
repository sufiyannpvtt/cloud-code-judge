#!/bin/bash

# Java Code Execution Script
# This script compiles and runs Java code with security restrictions

set -e

CODE_FILE="/app/code/Solution.java"
INPUT_FILE="/app/input/input.txt"
OUTPUT_FILE="/app/output/output.txt"
ERROR_FILE="/app/output/error.txt"
CLASS_FILE="/app/code/Solution.class"

# Clean up previous runs
rm -f "$CLASS_FILE" "$OUTPUT_FILE" "$ERROR_FILE"

# Compile the Java code
echo "Compiling Java code..."
if ! javac "$CODE_FILE" 2>"$ERROR_FILE"; then
    echo "COMPILATION_ERROR" > "$OUTPUT_FILE"
    cat "$ERROR_FILE" >> "$OUTPUT_FILE"
    exit 1
fi

# Run the Java code
echo "Running Java code..."
cd /app/code
if timeout 5s java -Xmx128m Solution < "$INPUT_FILE" > "$OUTPUT_FILE" 2>"$ERROR_FILE"; then
    echo "SUCCESS"
else
    EXIT_CODE=$?
    if [ $EXIT_CODE -eq 124 ]; then
        echo "TIME_LIMIT_EXCEEDED" > "$OUTPUT_FILE"
    else
        echo "RUNTIME_ERROR" > "$OUTPUT_FILE"
        cat "$ERROR_FILE" >> "$OUTPUT_FILE"
    fi
    exit $EXIT_CODE
fi
