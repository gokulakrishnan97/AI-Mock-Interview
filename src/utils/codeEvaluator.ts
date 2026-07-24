import { TestCase } from '../types';

export interface LocalTestResult {
  testCaseId: string;
  input: string;
  expected: string;
  actual: string;
  passed: boolean;
  executionTimeMs: number;
  error?: string;
}

export function runLocalJavaScriptTests(code: string, testCases: TestCase[]): LocalTestResult[] {
  const results: LocalTestResult[] = [];

  for (const tc of testCases) {
    const startTime = performance.now();
    try {
      // Capture console logs safely
      let logs: string[] = [];
      const customConsole = {
        log: (...args: any[]) => logs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ')),
        error: (...args: any[]) => logs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ')),
        warn: () => {},
      };

      // Wrap in isolated function
      const wrappedCode = `
        ${code}
        
        // Extract function or class
        let mainFn = null;
        if (typeof twoSum === 'function') mainFn = twoSum;
        else if (typeof isValid === 'function') mainFn = isValid;
        else if (typeof debounce === 'function') mainFn = debounce;
        else if (typeof LRUCache === 'function') mainFn = LRUCache;

        if (mainFn) {
          return mainFn;
        }
      `;

      // Try evaluating code
      const runFn = new Function('console', wrappedCode);
      const fn = runFn(customConsole);

      let actualOutput = '';

      if (typeof fn === 'function') {
        // Parse input args safely
        const parsedArgs = parseInputToArgs(tc.input);
        const result = fn(...parsedArgs);
        actualOutput = typeof result === 'object' ? JSON.stringify(result) : String(result);
      } else if (logs.length > 0) {
        actualOutput = logs[logs.length - 1];
      } else {
        actualOutput = 'Executed cleanly without return value';
      }

      const executionTimeMs = Math.round((performance.now() - startTime) * 100) / 100;
      const normalizedActual = normalizeString(actualOutput);
      const normalizedExpected = normalizeString(tc.expectedOutput);
      const passed = normalizedActual === normalizedExpected || normalizedActual.includes(normalizedExpected);

      results.push({
        testCaseId: tc.id,
        input: tc.input,
        expected: tc.expectedOutput,
        actual: actualOutput,
        passed,
        executionTimeMs,
      });
    } catch (err: any) {
      const executionTimeMs = Math.round((performance.now() - startTime) * 100) / 100;
      results.push({
        testCaseId: tc.id,
        input: tc.input,
        expected: tc.expectedOutput,
        actual: 'Error',
        passed: false,
        executionTimeMs,
        error: err?.message || 'Syntax or Runtime Exception',
      });
    }
  }

  return results;
}

function parseInputToArgs(inputStr: string): any[] {
  try {
    // Convert e.g., "nums = [2, 7, 11, 15], target = 9" -> [[2,7,11,15], 9]
    if (inputStr.includes('=')) {
      const parts = inputStr.split(',').map((p) => p.substring(p.indexOf('=') + 1).trim());
      return parts.map((p) => {
        try {
          return JSON.parse(p);
        } catch {
          return p.replace(/^["']|["']$/g, '');
        }
      });
    }
    return [JSON.parse(inputStr)];
  } catch {
    return [inputStr];
  }
}

function normalizeString(str: string): string {
  return str.replace(/\s+/g, '').replace(/,/g, ',').toLowerCase();
}
