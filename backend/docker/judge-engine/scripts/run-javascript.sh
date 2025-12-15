#!/bin/bash

# JavaScript Code Execution Script
# This script runs JavaScript code with security restrictions

set -e

CODE_FILE="/app/code/solution.js"
INPUT_FILE="/app/input/input.txt"
OUTPUT_FILE="/app/output/output.txt"
ERROR_FILE="/app/output/error.txt"

# Clean up previous runs
rm -f "$OUTPUT_FILE" "$ERROR_FILE"

# Run the JavaScript code
echo "Running JavaScript code..."
if timeout 5s node "$CODE_FILE" < "$INPUT_FILE" > "$OUTPUT_FILE" 2>"$ERROR_FILE"; then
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
