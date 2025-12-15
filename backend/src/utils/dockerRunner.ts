import { exec, spawn } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';
import { ITestResult } from '../models/Submission';

const execAsync = promisify(exec);

export interface ExecutionResult {
  status: 'success' | 'timeout' | 'memory_exceeded' | 'runtime_error' | 'compilation_error';
  output: string;
  error: string;
  executionTime: number;
  memoryUsed: number;
}

export interface CodeExecutionOptions {
  code: string;
  language: string;
  testCases: Array<{
    input: string;
    expectedOutput: string;
  }>;
  timeLimit: number; // in milliseconds
  memoryLimit: number; // in MB
}

export class DockerRunner {
  private static readonly BASE_PATH = '/tmp/code-judge';
  private static readonly CONTAINER_PREFIX = 'code-judge-';

  /**
   * Execute code in a Docker container with security restrictions
   */
  static async executeCode(options: CodeExecutionOptions): Promise<ITestResult[]> {
    const containerName = `${DockerRunner.CONTAINER_PREFIX}${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const workDir = path.join(DockerRunner.BASE_PATH, containerName);

    try {
      // Create working directory
      await fs.mkdir(workDir, { recursive: true });

      // Write code to file
      const fileName = await this.writeCodeToFile(workDir, options.code, options.language);

      // Create Docker container with security restrictions
      await this.createSecureContainer(containerName, options.language, options.memoryLimit, workDir);
      await execAsync(`docker start ${containerName}`);

      // Execute test cases
      const results = await this.runTestCases(containerName, fileName, options);

      return results;
    } catch (error) {
      console.error('Docker execution error:', error);
      throw error;
    } finally {
      // Cleanup
      await this.cleanup(containerName, workDir);
    }
  }

  /**
   * Write code to appropriate file based on language
   */
  private static async writeCodeToFile(workDir: string, code: string, language: string): Promise<string> {
    let fileName: string;
    let fullCode: string;

    switch (language) {
      case 'cpp':
        fileName = 'solution.cpp';
        fullCode = code;
        break;
      case 'python':
        fileName = 'solution.py';
        fullCode = code;
        break;
      case 'java':
        fileName = 'Solution.java';
        fullCode = code;
        break;
      case 'javascript':
        fileName = 'solution.js';
        fullCode = code;
        break;
      default:
        throw new Error(`Unsupported language: ${language}`);
    }

    await fs.writeFile(path.join(workDir, fileName), fullCode, 'utf8');
    return fileName;
  }

  /**
   * Create Docker container with security restrictions
   */
  private static async createSecureContainer(
    containerName: string,
    language: string,
    memoryLimit: number,
    workDir: string
  ): Promise<void> {
    const image = this.getDockerImage(language);
    const memoryLimitMB = memoryLimit;
    
    // Security restrictions:
    // - No network access
    // - Read-only filesystem
    // - Limited memory
    // - No privileged access
    // - Restricted capabilities
    const command = [
      'docker', 'create',
      '--name', containerName,
      '--network', 'none', // No network access
      '--read-only', // Read-only rootfs; workdir is provided via volume below
      '-v', `${workDir}:/app:rw`, // Mount code directly
      '--memory', `${memoryLimitMB}m`, // Memory limit
      '--memory-swap', `${memoryLimitMB}m`, // No swap
      '--cpus', '1', // CPU limit
      '--security-opt', 'no-new-privileges:true', // No privilege escalation
      '--cap-drop', 'ALL', // Drop all capabilities
      '--user', '1000:1000', // Run as non-root user
      '--workdir', '/app',
      '--entrypoint', 'tail',
      image,
      '-f', '/dev/null' // keep container alive for exec
    ].join(' ');

    await execAsync(command);
  }

  /**
   * Get appropriate Docker image for language
   */
  private static getDockerImage(language: string): string {
    const images = {
      'cpp': 'gcc:latest',
      'python': 'python:3.9-slim',
      'java': 'openjdk:11-jre-slim',
      'javascript': 'node:16-alpine'
    };
    
    return images[language as keyof typeof images] || 'gcc:latest';
  }

  /**
   * Run test cases against the code
   */
  private static async runTestCases(
    containerName: string, 
    fileName: string, 
    options: CodeExecutionOptions
  ): Promise<ITestResult[]> {
    const results: ITestResult[] = [];

    for (let i = 0; i < options.testCases.length; i++) {
      const testCase = options.testCases[i];
      const result = await this.runSingleTestCase(containerName, fileName, testCase, i, options);
      results.push(result);
    }

    return results;
  }

  /**
   * Run a single test case
   */
  private static async runSingleTestCase(
    containerName: string,
    fileName: string,
    testCase: { input: string; expectedOutput: string },
    testCaseId: number,
    options: CodeExecutionOptions
  ): Promise<ITestResult> {
    const startTime = Date.now();
    
    try {
      // Compile code if needed
      if (options.language === 'cpp' || options.language === 'java') {
        await this.compileCode(containerName, fileName, options.language);
      }

      // Execute code with input
      const executionResult = await this.executeWithInput(
        containerName, 
        fileName, 
        testCase.input, 
        options
      );

      const executionTime = Date.now() - startTime;
      const expectedOutput = testCase.expectedOutput.trim();
      const actualOutput = executionResult.output.trim();

      return {
        testCaseId,
        status: actualOutput === expectedOutput ? 'passed' : 'failed',
        executionTime,
        memoryUsed: executionResult.memoryUsed,
        output: actualOutput,
        error: executionResult.error
      };

    } catch (error) {
      const executionTime = Date.now() - startTime;
      return {
        testCaseId,
        status: 'runtime_error',
        executionTime,
        memoryUsed: 0,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Compile code for compiled languages
   */
  private static async compileCode(containerName: string, fileName: string, language: string): Promise<void> {
    let compileCommand: string;

    switch (language) {
      case 'cpp':
        compileCommand = `docker exec ${containerName} g++ -o solution ${fileName} -std=c++17 -O2`;
        break;
      case 'java':
        compileCommand = `docker exec ${containerName} javac ${fileName}`;
        break;
      default:
        return; // No compilation needed
    }

    try {
      await execAsync(compileCommand);
    } catch (error) {
      throw new Error(`Compilation failed: ${error}`);
    }
  }

  /**
   * Execute code with input and capture output
   */
  private static async executeWithInput(
    containerName: string,
    fileName: string,
    input: string,
    options: CodeExecutionOptions
  ): Promise<ExecutionResult> {
    const timeoutMs = options.timeLimit;
    let runCommand: string;

    switch (options.language) {
      case 'cpp':
        runCommand = `docker exec ${containerName} timeout ${timeoutMs / 1000}s ./solution`;
        break;
      case 'python':
        runCommand = `docker exec ${containerName} timeout ${timeoutMs / 1000}s python ${fileName}`;
        break;
      case 'java':
        runCommand = `docker exec ${containerName} timeout ${timeoutMs / 1000}s java Solution`;
        break;
      case 'javascript':
        runCommand = `docker exec ${containerName} timeout ${timeoutMs / 1000}s node ${fileName}`;
        break;
      default:
        throw new Error(`Unsupported language: ${options.language}`);
    }

    return new Promise((resolve) => {
      const child = spawn('sh', ['-c', runCommand], {
        stdio: ['pipe', 'pipe', 'pipe']
      });

      let output = '';
      let error = '';
      let memoryUsed = 0;

      // Send input to the process
      child.stdin.write(input);
      child.stdin.end();

      // Capture output
      child.stdout.on('data', (data) => {
        output += data.toString();
      });

      child.stderr.on('data', (data) => {
        error += data.toString();
      });

      // Handle timeout
      const timeout = setTimeout(() => {
        child.kill('SIGKILL');
        resolve({
          status: 'timeout',
          output: '',
          error: 'Time limit exceeded',
          executionTime: timeoutMs,
          memoryUsed: 0
        });
      }, timeoutMs);

      child.on('close', (code) => {
        clearTimeout(timeout);
        
        resolve({
          status: code === 0 ? 'success' : 'runtime_error',
          output,
          error,
          executionTime: 0, // Will be calculated by caller
          memoryUsed
        });
      });
    });
  }

  /**
   * Cleanup container and files
   */
  private static async cleanup(containerName: string, workDir: string): Promise<void> {
    try {
      // Remove container
      await execAsync(`docker rm -f ${containerName}`);
    } catch (error) {
      console.error('Error removing container:', error);
    }

    try {
      // Remove working directory
      await fs.rm(workDir, { recursive: true, force: true });
    } catch (error) {
      console.error('Error removing work directory:', error);
    }
  }
}