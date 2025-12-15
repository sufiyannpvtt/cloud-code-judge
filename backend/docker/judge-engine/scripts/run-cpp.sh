#!/bin/bash

# C++ Code Execution Script
# This script compiles and runs C++ code with security restrictions

set -e

CODE_FILE="/app/code/solution.cpp"
INPUT_FILE="/app/input/input.txt"
OUTPUT_FILE="/app/output/output.txt"
ERROR_FILE="/app/output/error.txt"
EXECUTABLE="/app/code/solution"

# Clean up previous runs
rm -f "$EXECUTABLE" "$OUTPUT_FILE" "$ERROR_FILE"

# Compile the C++ code
echo "Compiling C++ code..."
if ! g++ -o "$EXECUTABLE" "$CODE_FILE" -std=c++17 -O2 -Wall -Wextra 2>"$ERROR_FILE"; then
    echo "COMPILATION_ERROR" > "$OUTPUT_FILE"
    cat "$ERROR_FILE" >> "$OUTPUT_FILE"
    exit 1
fi

# Run the executable with input
echo "Running C++ code..."
if timeout 5s "$EXECUTABLE" < "$INPUT_FILE" > "$OUTPUT_FILE" 2>"$ERROR_FILE"; then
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
