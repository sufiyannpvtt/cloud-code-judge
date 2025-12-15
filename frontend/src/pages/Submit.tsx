import React from 'react';
import { Link, useParams } from 'react-router-dom';

const Submit: React.FC = () => {
  const { problemId } = useParams<{ problemId: string }>();
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold text-gray-900">Submit Code</h1>
      <p className="text-gray-600">
        Submissions are now handled directly on the problem page after you run the visible tests.
      </p>
      {problemId && (
        <Link
          to={`/problems/${problemId}`}
          className="text-primary-600 font-semibold hover:underline"
        >
          Go to problem
        </Link>
      )}
    </div>
  );
};

export default Submit;
