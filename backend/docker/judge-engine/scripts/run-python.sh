#!/bin/bash

# Python Code Execution Script
# This script runs Python code with security restrictions

set -e

CODE_FILE="/app/code/solution.py"
INPUT_FILE="/app/input/input.txt"
OUTPUT_FILE="/app/output/output.txt"
ERROR_FILE="/app/output/error.txt"

# Clean up previous runs
rm -f "$OUTPUT_FILE" "$ERROR_FILE"

# Run the Python code
echo "Running Python code..."
if timeout 5s python3 "$CODE_FILE" < "$INPUT_FILE" > "$OUTPUT_FILE" 2>"$ERROR_FILE"; then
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
