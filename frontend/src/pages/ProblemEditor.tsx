import React, { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import toast from 'react-hot-toast';
import { problemsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

type Difficulty = 'easy' | 'medium' | 'hard';

interface ProblemForm {
  title: string;
  description: string;
  difficulty: Difficulty;
  timeLimit: number;
  memoryLimit: number;
  sampleInput: string;
  sampleOutput: string;
  constraints: string;
  tags: string;
  testCasesText: string; // newline-delimited: input|expected|hiddenFlag
}

const emptyForm: ProblemForm = {
  title: '',
  description: '',
  difficulty: 'easy',
  timeLimit: 1000,
  memoryLimit: 128,
  sampleInput: '',
  sampleOutput: '',
  constraints: '',
  tags: '',
  testCasesText: '',
};

const parseTestCases = (text: string) => {
  return text
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => {
      const [input = '', expectedOutput = '', hidden = 'true'] = line.split('|');
      return {
        input: input.trim(),
        expectedOutput: expectedOutput.trim(),
        isHidden: hidden.trim().toLowerCase() !== 'false',
      };
    });
};

const ProblemEditor: React.FC = () => {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProblemForm>(emptyForm);

  const { data: problemsRes, isLoading } = useQuery(['manage-problems'], () =>
    problemsAPI.getProblems({ limit: 200, sortBy: 'createdAt', sortOrder: 'desc' })
  );

  const problems = problemsRes?.data?.problems || [];

  const upsertMutation = useMutation(
    async () => {
      const payload = {
        title: form.title,
        description: form.description,
        difficulty: form.difficulty,
        timeLimit: form.timeLimit,
        memoryLimit: form.memoryLimit,
        sampleInput: form.sampleInput,
        sampleOutput: form.sampleOutput,
        constraints: form.constraints,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
        testCases: parseTestCases(form.testCasesText),
      };
      if (editingId) {
        return problemsAPI.updateProblem(editingId, payload);
      }
      return problemsAPI.createProblem(payload);
    },
    {
      onSuccess: (res) => {
        if (res.success) {
          toast.success(editingId ? 'Problem updated' : 'Problem created');
          setForm(emptyForm);
          setEditingId(null);
          qc.invalidateQueries(['manage-problems']);
        } else {
          toast.error(res.message || 'Save failed');
        }
      },
      onError: (err: any) => {
        toast.error(err.response?.data?.message || 'Save failed');
      },
    }
  );

  const deleteMutation = useMutation(
    async (id: string) => problemsAPI.deleteProblem(id),
    {
      onSuccess: (res) => {
        if (res.success) {
          toast.success('Problem deleted');
          qc.invalidateQueries(['manage-problems']);
        } else {
          toast.error(res.message || 'Delete failed');
        }
      },
      onError: (err: any) => {
        toast.error(err.response?.data?.message || 'Delete failed');
      },
    }
  );

  const startEdit = (p: any) => {
    setEditingId(p._id);
    setForm({
      title: p.title,
      description: p.description,
      difficulty: p.difficulty,
      timeLimit: p.timeLimit,
      memoryLimit: p.memoryLimit,
      sampleInput: p.sampleInput,
      sampleOutput: p.sampleOutput,
      constraints: p.constraints,
      tags: (p.tags || []).join(', '),
      testCasesText: (p.testCases || []).map((tc: any) => `${tc.input}|${tc.expectedOutput}|${tc.isHidden}`).join('\n'),
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const canEdit = useMemo(() => {
    return user?.role === 'admin' || user?.role === 'moderator';
  }, [user]);

  if (!canEdit) {
    return <div className="text-red-500">You do not have permission to manage problems.</div>;
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Problem Editor</h1>
          <p className="text-gray-600">Create, update, or delete problem statements.</p>
        </div>
        <button
          onClick={resetForm}
          className="px-4 py-2 rounded-md bg-primary-600 text-white hover:bg-primary-700"
        >
          New Problem
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white shadow rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                {editingId ? 'Edit Problem' : 'Create Problem'}
              </h2>
              <span className="text-sm text-gray-500">{editingId ? 'Editing existing' : 'New item'}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="text-sm font-medium text-gray-700">Title</label>
                <input
                  className="w-full border rounded px-3 py-2"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Difficulty</label>
                <select
                  className="w-full border rounded px-3 py-2"
                  value={form.difficulty}
                  onChange={(e) => setForm({ ...form, difficulty: e.target.value as Difficulty })}
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Tags (comma separated)</label>
                <input
                  className="w-full border rounded px-3 py-2"
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  placeholder="array, dp, graph"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Time Limit (ms)</label>
                <input
                  type="number"
                  className="w-full border rounded px-3 py-2"
                  value={form.timeLimit}
                  onChange={(e) => setForm({ ...form, timeLimit: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Memory Limit (MB)</label>
                <input
                  type="number"
                  className="w-full border rounded px-3 py-2"
                  value={form.memoryLimit}
                  onChange={(e) => setForm({ ...form, memoryLimit: Number(e.target.value) })}
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Description</label>
              <textarea
                className="w-full border rounded px-3 py-2 h-32"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Sample Input</label>
                <textarea
                  className="w-full border rounded px-3 py-2 h-20"
                  value={form.sampleInput}
                  onChange={(e) => setForm({ ...form, sampleInput: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Sample Output</label>
                <textarea
                  className="w-full border rounded px-3 py-2 h-20"
                  value={form.sampleOutput}
                  onChange={(e) => setForm({ ...form, sampleOutput: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Constraints</label>
              <textarea
                className="w-full border rounded px-3 py-2 h-20"
                value={form.constraints}
                onChange={(e) => setForm({ ...form, constraints: e.target.value })}
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Test Cases (one per line: input|expected|hidden?)</label>
              <textarea
                className="w-full border rounded px-3 py-2 h-32 font-mono text-sm"
                value={form.testCasesText}
                onChange={(e) => setForm({ ...form, testCasesText: e.target.value })}
                placeholder={`2 7 11 15|0 1|true\n3 2 4|1 2|true\n1 2 3|0 1|false`}
              />
              <p className="text-xs text-gray-500 mt-1">Use "false" in third field to make a test public/visible.</p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => upsertMutation.mutate()}
                disabled={upsertMutation.isLoading}
                className="px-4 py-2 rounded-md bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-50"
              >
                {upsertMutation.isLoading ? 'Saving...' : editingId ? 'Update Problem' : 'Create Problem'}
              </button>
              {editingId && (
                <button
                  onClick={resetForm}
                  className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="bg-white shadow rounded-lg p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Existing Problems ({problems.length})</h3>
            {isLoading && <p className="text-sm text-gray-500">Loading...</p>}
            {!isLoading && problems.length === 0 && <p className="text-sm text-gray-500">No problems yet.</p>}
            <div className="space-y-2 max-h-[70vh] overflow-y-auto">
              {problems.map((p: any) => (
                <div key={p._id} className="border rounded-md p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{p.title}</p>
                      <p className="text-xs text-gray-500 capitalize">{p.difficulty}</p>
                      <p className="text-xs text-gray-500 mt-1">{p.tags?.slice(0, 3).join(', ')}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => startEdit(p)}
                        className="text-blue-600 text-xs font-semibold hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm('Delete this problem?')) {
                            deleteMutation.mutate(p._id);
                          }
                        }}
                        className="text-red-600 text-xs font-semibold hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProblemEditor;

