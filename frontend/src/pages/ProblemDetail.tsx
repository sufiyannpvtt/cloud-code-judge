import React, { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from 'react-query';
import toast from 'react-hot-toast';
import { problemsAPI, submissionsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import {
  BoltIcon,
  ClockIcon,
  TagIcon,
  CheckCircleIcon,
  PlayIcon,
} from '@heroicons/react/24/outline';

const difficultyBadge = (difficulty: string) => {
  switch (difficulty) {
    case 'easy':
      return 'bg-green-100 text-green-800';
    case 'medium':
      return 'bg-yellow-100 text-yellow-800';
    default:
      return 'bg-red-100 text-red-800';
  }
};

const ProblemDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuth();
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState<'cpp' | 'python' | 'java' | 'javascript'>('cpp');
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [runPassed, setRunPassed] = useState(false);
  const [runResults, setRunResults] = useState<any[]>([]);

  const { data: problemResp, isLoading } = useQuery(
    ['problem-detail', id],
    () => problemsAPI.getProblem(id || ''),
    { enabled: !!id }
  );

  const problem = problemResp?.data?.problem;

  const meta = useMemo(() => {
    if (!problem) return null;
    const acceptanceRate =
      problem.totalSubmissions > 0
        ? Math.round((problem.acceptedSubmissions / problem.totalSubmissions) * 100)
        : 0;
    return { acceptanceRate };
  }, [problem]);

  const handleRun = async () => {
    if (!id) return;
    setIsRunning(true);
    setRunPassed(false);
    try {
      const res = await submissionsAPI.runCode({ problemId: id, code, language });
      if (res.success) {
        setRunResults(res.data.testResults || []);
        const passed = !!res.data.passed;
        setRunPassed(passed);
        toast[passed ? 'success' : 'error'](passed ? 'All tests passed!' : 'Some tests failed');
      } else {
        toast.error(res.message || 'Run failed');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Run failed');
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (!id) return;
    setIsSubmitting(true);
    try {
      const res = await submissionsAPI.submitCode({ problemId: id, code, language });
      if (res.success) {
        toast.success('Submission sent!');
      } else {
        toast.error(res.message || 'Submit failed');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Submit failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div className="text-gray-500">Loading...</div>;
  }

  if (!problem) {
    return <div className="text-gray-500">Problem not found.</div>;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <h1 className="text-3xl font-bold text-gray-900">{problem.title}</h1>
        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${difficultyBadge(problem.difficulty)}`}>
          {problem.difficulty}
        </span>
      </div>
      <p className="text-gray-700 leading-relaxed whitespace-pre-line">{problem.description}</p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow p-4 flex items-center gap-2">
          <ClockIcon className="h-5 w-5 text-gray-500" />
          <div>
            <p className="text-xs text-gray-500">Limits</p>
            <p className="text-sm font-semibold text-gray-800">
              {problem.timeLimit} ms · {problem.memoryLimit} MB
            </p>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4 flex items-center gap-2">
          <BoltIcon className="h-5 w-5 text-gray-500" />
          <div>
            <p className="text-xs text-gray-500">Acceptance</p>
            <p className="text-sm font-semibold text-gray-800">{meta?.acceptanceRate}%</p>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4 flex items-center gap-2">
          <TagIcon className="h-5 w-5 text-gray-500" />
          <div className="flex flex-wrap gap-2">
            {problem.tags?.map((t: string) => (
              <span key={t} className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-4">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">Sample</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-700">
          <div>
            <p className="font-semibold">Input</p>
            <pre className="bg-gray-50 p-3 rounded border whitespace-pre-wrap">{problem.sampleInput}</pre>
          </div>
          <div>
            <p className="font-semibold">Output</p>
            <pre className="bg-gray-50 p-3 rounded border whitespace-pre-wrap">{problem.sampleOutput}</pre>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Solve</h2>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as any)}
            className="border rounded px-3 py-2 text-sm focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="cpp">C++17</option>
            <option value="python">Python</option>
            <option value="java">Java</option>
            <option value="javascript">JavaScript</option>
          </select>
        </div>
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Write your solution here..."
          rows={14}
          className="w-full border rounded-md p-3 font-mono text-sm focus:ring-primary-500 focus:border-primary-500"
          spellCheck={false}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          style={{ tabSize: 2 }}
        />
        {!isAuthenticated && (
          <p className="text-sm text-red-500">Please log in to run tests and submit.</p>
        )}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleRun}
            disabled={!isAuthenticated || isRunning}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <PlayIcon className="h-5 w-5" />
            {isRunning ? 'Running...' : 'Run Tests'}
          </button>
          {runPassed && (
            <button
              onClick={handleSubmit}
              disabled={!isAuthenticated || isSubmitting}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-50"
            >
              <CheckCircleIcon className="h-5 w-5" />
              {isSubmitting ? 'Submitting...' : 'Submit'}
            </button>
          )}
          {!runPassed && (
            <span className="text-sm text-gray-500">Submit appears after a passing run.</span>
          )}
        </div>

        {runResults.length > 0 && (
          <div className="mt-3">
            <h3 className="text-sm font-semibold text-gray-800 mb-2">Run results</h3>
            <div className="divide-y border rounded-md">
              {runResults.map((r: any, idx: number) => (
                <div key={idx} className="p-3 text-sm flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Test #{idx + 1}</span>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        r.status === 'passed'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {r.status}
                    </span>
                  </div>
                  {r.output && (
                    <div className="text-gray-600 space-y-1">
                      <div className="text-xs font-medium uppercase text-gray-500">Output</div>
                      <pre className="bg-gray-50 p-2 rounded border font-mono whitespace-pre-wrap break-words">
                        {r.output}
                      </pre>
                    </div>
                  )}
                  {r.error && (
                    <div className="text-red-600 space-y-1">
                      <div className="text-xs font-medium uppercase text-red-500">Error</div>
                      <pre className="bg-red-50 p-2 rounded border border-red-200 font-mono whitespace-pre-wrap break-words">
                        {r.error}
                      </pre>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProblemDetail;
