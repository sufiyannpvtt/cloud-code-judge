import React from 'react';
import { useQuery } from 'react-query';
import { problemsAPI, submissionsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import {
  UserCircleIcon,
  CheckCircleIcon,
  ClockIcon,
  ChartBarIcon,
  BookOpenIcon,
} from '@heroicons/react/24/outline';

const Profile: React.FC = () => {
  const { user, isAuthenticated } = useAuth();

  const { data: progressData } = useQuery(
    'my-problem-progress',
    problemsAPI.getMyProgress,
    { enabled: isAuthenticated }
  );

  const { data: recentSubs } = useQuery(
    ['my-submissions', 5],
    () => submissionsAPI.getUserSubmissions({ limit: 5 }),
    { enabled: isAuthenticated }
  );

  const progressSummary = progressData?.data?.summary || {
    totalProblems: 0,
    completed: 0,
    inProgress: 0,
    notStarted: 0,
  };
  const progressList = progressData?.data?.problems || [];
  const submissions = recentSubs?.data?.submissions || [];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <UserCircleIcon className="h-12 w-12 text-primary-600" />
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
          <p className="text-gray-600">Your coding profile and problem repo.</p>
          {user && (
            <div className="text-sm text-gray-500 mt-1">
              {user.username} · {user.email} · Role: {user.role}
            </div>
          )}
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white shadow rounded-lg p-4">
          <p className="text-xs text-gray-500">Problems Solved</p>
          <p className="text-2xl font-semibold text-primary-700">{progressSummary.completed}</p>
        </div>
        <div className="bg-white shadow rounded-lg p-4">
          <p className="text-xs text-gray-500">In Progress</p>
          <p className="text-2xl font-semibold text-blue-700">{progressSummary.inProgress}</p>
        </div>
        <div className="bg-white shadow rounded-lg p-4">
          <p className="text-xs text-gray-500">Not Started</p>
          <p className="text-2xl font-semibold text-gray-700">{progressSummary.notStarted}</p>
        </div>
        <div className="bg-white shadow rounded-lg p-4">
          <p className="text-xs text-gray-500">Total Problems</p>
          <p className="text-2xl font-semibold text-emerald-700">{progressSummary.totalProblems}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Problem repo */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpenIcon className="h-5 w-5 text-primary-600" />
              <h2 className="text-lg font-semibold text-gray-900">Problem Repo</h2>
            </div>
            <span className="text-sm text-gray-500">Your attempts & completions</span>
          </div>
          <div className="divide-y">
            {progressList.length === 0 && (
              <div className="p-4 text-gray-500 text-sm">No attempts yet. Start solving!</div>
            )}
            {progressList.map((p: any) => (
              <div key={p.problemId} className="p-4 flex items-start justify-between gap-3">
                <div>
                  <Link
                    to={`/problems/${p.problemId}`}
                    className="text-sm font-semibold text-primary-700 hover:underline"
                  >
                    {p.title}
                  </Link>
                  <div className="mt-1 flex items-center gap-3 text-xs text-gray-500">
                    <span className="uppercase tracking-wide">{p.difficulty}</span>
                    <span className="inline-flex items-center gap-1">
                      <ChartBarIcon className="h-4 w-4" />
                      {p.acceptanceRate}% acceptance
                    </span>
                    {p.lastSubmissionAt && (
                      <span className="inline-flex items-center gap-1">
                        <ClockIcon className="h-4 w-4" />
                        {new Date(p.lastSubmissionAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    p.status === 'completed'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {p.status === 'completed' ? 'Completed' : 'In Progress'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent submissions */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircleIcon className="h-5 w-5 text-primary-600" />
              <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
            </div>
            <Link to="/submissions" className="text-sm text-primary-600 hover:underline">
              View all
            </Link>
          </div>
          <div className="divide-y">
            {submissions.length === 0 && (
              <div className="p-4 text-gray-500 text-sm">No submissions yet.</div>
            )}
            {submissions.map((s: any) => (
              <div key={s._id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-900">{s.problemId?.title || 'Problem'}</p>
                  <p className="text-xs text-gray-500">{new Date(s.submittedAt).toLocaleString()}</p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    s.verdict === 'accepted'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {s.verdict}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
