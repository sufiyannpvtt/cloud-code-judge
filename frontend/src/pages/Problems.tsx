import React, { useMemo, useState } from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { problemsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import {
  FunnelIcon,
  MagnifyingGlassIcon,
  CheckCircleIcon,
  ClockIcon,
  BoltIcon,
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

const statusBadge = (status: string) => {
  switch (status) {
    case 'completed':
      return 'bg-primary-100 text-primary-800';
    case 'in_progress':
      return 'bg-blue-100 text-blue-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const Problems: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState<string>('all');
  const [tag, setTag] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('createdAt');

  const { data: tagsData } = useQuery('problem-tags', problemsAPI.getTags);
  const tags: string[] = tagsData?.data?.tags || [];

  const {
    data: problemsData,
    isLoading,
  } = useQuery(
    ['problems-list', search, difficulty, tag, sortBy],
    () =>
      problemsAPI.getProblems({
        search: search || undefined,
        difficulty: difficulty !== 'all' ? difficulty : undefined,
        tags: tag !== 'all' ? [tag] : undefined,
        sortBy,
        sortOrder: sortBy === 'title' ? 'asc' : 'desc',
        limit: 100,
      }),
    { keepPreviousData: true }
  );

  const problems = problemsData?.data?.problems || [];

  const summary = useMemo(() => {
    const total = problems.length;
    const completed = problems.filter((p: any) => p.userStatus === 'completed').length;
    const inProgress = problems.filter((p: any) => p.userStatus === 'in_progress').length;
    return { total, completed, inProgress, notStarted: total - completed - inProgress };
  }, [problems]);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Problems</h1>
          <p className="mt-2 text-gray-600">Browse, filter, and track your progress.</p>
        </div>
        {isAuthenticated && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full sm:w-auto">
            <div className="bg-primary-50 px-3 py-2 rounded-md">
              <p className="text-xs text-gray-500">Completed</p>
              <p className="text-lg font-semibold text-primary-700">{summary.completed}</p>
            </div>
            <div className="bg-blue-50 px-3 py-2 rounded-md">
              <p className="text-xs text-gray-500">In Progress</p>
              <p className="text-lg font-semibold text-blue-700">{summary.inProgress}</p>
            </div>
            <div className="bg-gray-50 px-3 py-2 rounded-md">
              <p className="text-xs text-gray-500">Not Started</p>
              <p className="text-lg font-semibold text-gray-700">{summary.notStarted}</p>
            </div>
            <div className="bg-emerald-50 px-3 py-2 rounded-md">
              <p className="text-xs text-gray-500">Total</p>
              <p className="text-lg font-semibold text-emerald-700">{summary.total}</p>
            </div>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4 space-y-4">
        <div className="flex items-center text-gray-700 font-medium">
          <FunnelIcon className="h-5 w-5 mr-2" />
          Filters
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative">
            <MagnifyingGlassIcon className="h-5 w-5 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search title or description"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border rounded-md focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="w-full border rounded-md px-3 py-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="all">All difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
          <select
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            className="w-full border rounded-md px-3 py-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="all">All topics</option>
            {tags.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full border rounded-md px-3 py-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="createdAt">Newest</option>
            <option value="title">Title (A-Z)</option>
            <option value="difficulty">Difficulty</option>
            <option value="totalSubmissions">Most submissions</option>
          </select>
        </div>
      </div>

      {/* Problem list */}
      <div className="bg-white rounded-lg shadow divide-y">
        {isLoading && (
          <div className="p-6 text-gray-500">Loading problems...</div>
        )}
        {!isLoading && problems.length === 0 && (
          <div className="p-6 text-gray-500">No problems found.</div>
        )}
        {problems.map((problem: any) => (
          <div key={problem._id} className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <Link
                    to={`/problems/${problem._id}`}
                    className="text-lg font-semibold text-primary-700 hover:underline"
                  >
                    {problem.title}
                  </Link>
                  <span className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${difficultyBadge(problem.difficulty)}`}>
                    {problem.difficulty}
                  </span>
                  <span className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${statusBadge(problem.userStatus)}`}>
                    {problem.userStatus.replace('_', ' ')}
                  </span>
                </div>
                <p className="mt-2 text-sm text-gray-600 line-clamp-2">{problem.description}</p>
                <div className="mt-3 flex items-center gap-4 text-sm text-gray-500 flex-wrap">
                  <span className="inline-flex items-center">
                    <ClockIcon className="h-4 w-4 mr-1" />
                    {problem.timeLimit} ms
                  </span>
                  <span className="inline-flex items-center">
                    <BoltIcon className="h-4 w-4 mr-1" />
                    Acceptance {problem.acceptanceRate}%
                  </span>
                  <span>{problem.totalSubmissions} submissions</span>
                  <div className="flex flex-wrap gap-2">
                    {problem.tags?.slice(0, 3).map((t: string) => (
                      <span key={t} className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">{t}</span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {problem.userStatus === 'completed' ? (
                  <span className="inline-flex items-center px-3 py-1 text-sm font-medium text-green-700 bg-green-100 rounded-full">
                    <CheckCircleIcon className="h-5 w-5 mr-1" />
                    Solved
                  </span>
                ) : (
                  <Link
                    to={`/problems/${problem._id}`}
                    className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-md"
                  >
                    Solve
                  </Link>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Problems;
