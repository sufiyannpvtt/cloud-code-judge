import React, { useState } from 'react';

const SubmissionForm: React.FC = () => {
    const [userId, setUserId] = useState('');
    const [problemId, setProblemId] = useState('');
    const [code, setCode] = useState('');
    const [language, setLanguage] = useState('javascript');
    const [result, setResult] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const submissionData = { userId, problemId, code, language };

        try {
            const response = await fetch('/api/submissions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(submissionData),
            });

            const data = await response.json();
            setResult(data.result);
        } catch (error) {
            console.error('Error submitting code:', error);
            setResult('Error submitting code');
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <div>
                <label>User ID:</label>
                <input type="text" value={userId} onChange={(e) => setUserId(e.target.value)} required />
            </div>
            <div>
                <label>Problem ID:</label>
                <input type="text" value={problemId} onChange={(e) => setProblemId(e.target.value)} required />
            </div>
            <div>
                <label>Code:</label>
                <textarea value={code} onChange={(e) => setCode(e.target.value)} required />
            </div>
            <div>
                <label>Language:</label>
                <select value={language} onChange={(e) => setLanguage(e.target.value)}>
                    <option value="javascript">JavaScript</option>
                    <option value="python">Python</option>
                    <option value="java">Java</option>
                </select>
            </div>
            <button type="submit">Submit</button>
            {result && <div>Result: {result}</div>}
        </form>
    );
};

export default SubmissionForm;