import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useQuery } from 'react-query';
import { problemsAPI, leaderboardAPI } from '../services/api';
import {
  CodeBracketIcon,
  TrophyIcon,
  ClockIcon,
  CheckCircleIcon,
  UsersIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline';

const Home: React.FC = () => {
  const { isAuthenticated, user } = useAuth();

  // Fetch recent problems
  const { data: problemsData } = useQuery('recent-problems', () =>
    problemsAPI.getProblems({ limit: 6, sortBy: 'createdAt', sortOrder: 'desc' })
  );

  // Fetch top performers
  const { data: leaderboardData } = useQuery('top-performers', () =>
    leaderboardAPI.getTopPerformers(5)
  );

  const recentProblems = problemsData?.data?.problems || [];
  const topPerformers = leaderboardData?.data?.performers || [];

  return (
    <div className="max-w-7xl mx-auto">
      {/* Hero Section */}
      <div className="text-center py-12">
        <h1 className="text-4xl font-bold text-gray-900 sm:text-5xl md:text-6xl">
          <span className="block">Cloud-Based</span>
          <span className="block text-primary-600">Code Judge Platform</span>
        </h1>
        <p className="mt-3 max-w-md mx-auto text-base text-gray-500 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl">
          Practice coding, solve problems, and compete with developers worldwide in a secure, 
          Docker-isolated environment.
        </p>
        <div className="mt-5 max-w-md mx-auto sm:flex sm:justify-center md:mt-8">
          {isAuthenticated ? (
            <div className="space-y-4 sm:space-y-0 sm:space-x-4 sm:flex">
              <Link
                to="/problems"
                className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 md:py-4 md:text-lg md:px-10"
              >
                <CodeBracketIcon className="h-5 w-5 mr-2" />
                Browse Problems
              </Link>
              <Link
                to="/leaderboard"
                className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-primary-700 bg-primary-100 hover:bg-primary-200 md:py-4 md:text-lg md:px-10"
              >
                <TrophyIcon className="h-5 w-5 mr-2" />
                View Leaderboard
              </Link>
            </div>
          ) : (
            <div className="space-y-4 sm:space-y-0 sm:space-x-4 sm:flex">
              <Link
                to="/register"
                className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 md:py-4 md:text-lg md:px-10"
              >
                Get Started
              </Link>
              <Link
                to="/login"
                className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-primary-700 bg-primary-100 hover:bg-primary-200 md:py-4 md:text-lg md:px-10"
              >
                Sign In
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Stats Section */}
      {isAuthenticated && user && (
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Your Progress</h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="bg-primary-50 overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <CheckCircleIcon className="h-6 w-6 text-primary-600" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Problems Solved
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {user.acceptedSubmissions}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-success-50 overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <ChartBarIcon className="h-6 w-6 text-success-600" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Total Submissions
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {user.totalSubmissions}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-warning-50 overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <TrophyIcon className="h-6 w-6 text-warning-600" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Current Rank
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        #{user.rank || 'N/A'}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Problems */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Recent Problems</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {recentProblems.map((problem: any) => (
              <div key={problem._id} className="px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <Link
                      to={`/problems/${problem._id}`}
                      className="text-sm font-medium text-primary-600 hover:text-primary-500"
                    >
                      {problem.title}
                    </Link>
                    <div className="mt-1 flex items-center space-x-4 text-sm text-gray-500">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        problem.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
                        problem.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {problem.difficulty}
                      </span>
                      <span className="flex items-center">
                        <ClockIcon className="h-4 w-4 mr-1" />
                        {problem.timeLimit}ms
                      </span>
                    </div>
                  </div>
                  <div className="text-sm text-gray-500">
                    {problem.totalSubmissions} submissions
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
            <Link
              to="/problems"
              className="text-sm font-medium text-primary-600 hover:text-primary-500"
            >
              View all problems →
            </Link>
          </div>
        </div>

        {/* Top Performers */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Top Performers</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {topPerformers.map((performer: any, index: number) => (
              <div key={performer.username} className="px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        index === 0 ? 'bg-yellow-100 text-yellow-800' :
                        index === 1 ? 'bg-gray-100 text-gray-800' :
                        index === 2 ? 'bg-orange-100 text-orange-800' :
                        'bg-primary-100 text-primary-800'
                      }`}>
                        {index + 1}
                      </div>
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">
                        {performer.username}
                      </div>
                      <div className="text-sm text-gray-500">
                        {performer.acceptedSubmissions} solved
                      </div>
                    </div>
                  </div>
                  <div className="text-sm text-gray-500">
                    {performer.acceptanceRate}% success rate
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
            <Link
              to="/leaderboard"
              className="text-sm font-medium text-primary-600 hover:text-primary-500"
            >
              View full leaderboard →
            </Link>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="mt-16">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-gray-900">
            Why Choose Our Platform?
          </h2>
          <p className="mt-4 max-w-2xl text-xl text-gray-500 mx-auto">
            Built with security, performance, and developer experience in mind.
          </p>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <div className="text-center">
            <div className="flex items-center justify-center h-12 w-12 rounded-md bg-primary-500 text-white mx-auto">
              <CodeBracketIcon className="h-6 w-6" />
            </div>
            <h3 className="mt-6 text-lg font-medium text-gray-900">Multiple Languages</h3>
            <p className="mt-2 text-base text-gray-500">
              Support for C++, Python, Java, and JavaScript with proper syntax highlighting.
            </p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center h-12 w-12 rounded-md bg-primary-500 text-white mx-auto">
              <UsersIcon className="h-6 w-6" />
            </div>
            <h3 className="mt-6 text-lg font-medium text-gray-900">Secure Execution</h3>
            <p className="mt-2 text-base text-gray-500">
              Docker-based sandboxing ensures your code runs in complete isolation.
            </p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center h-12 w-12 rounded-md bg-primary-500 text-white mx-auto">
              <TrophyIcon className="h-6 w-6" />
            </div>
            <h3 className="mt-6 text-lg font-medium text-gray-900">Real-time Results</h3>
            <p className="mt-2 text-base text-gray-500">
              Get instant feedback on your submissions with detailed test case results.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;