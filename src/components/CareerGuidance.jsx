import React, { useState } from 'react';

const CareerGuidance = ({ profile, jobRole }) => {
    const [activeTab, setActiveTab] = useState('jobs');

    const jobSuggestions = [
        {
            title: 'Senior Software Engineer',
            company: 'Microsoft',
            match: 92,
            location: 'Seattle, WA',
            description: 'Seeking an experienced engineer with strong system design skills',
        },
        {
            title: 'Full Stack Developer',
            company: 'Meta',
            match: 88,
            location: 'Menlo Park, CA',
            description: 'Looking for developers with React and Node.js experience',
        },
        {
            title: 'Software Engineer II',
            company: 'Amazon',
            match: 85,
            location: 'Seattle, WA',
            description: 'Cloud services and scalable architecture focus',
        },
    ];

    const resumeKeywords = [
        { keyword: 'Microservices', score: 95, importance: 'High' },
        { keyword: 'AWS/Azure', score: 90, importance: 'High' },
        { keyword: 'Docker/Kubernetes', score: 85, importance: 'High' },
        { keyword: 'CI/CD Pipelines', score: 80, importance: 'Medium' },
        { keyword: 'System Design', score: 75, importance: 'High' },
        { keyword: 'GraphQL', score: 70, importance: 'Medium' },
    ];

    const missingKeywords = [
        { keyword: 'Kubernetes', reason: 'Highly demanded for cloud roles' },
        { keyword: 'MongoDB', reason: 'NoSQL database experience' },
        { keyword: 'GraphQL', reason: 'Modern API development' },
        { keyword: 'TensorFlow', reason: 'ML/AI experience' },
    ];

    return (
        <div className="career-guidance">
            <div className="career-header">
                <h2>Career Guidance</h2>
                <div className="career-tabs">
                    <button
                        className={activeTab === 'jobs' ? 'active' : ''}
                        onClick={() => setActiveTab('jobs')}
                    >
                        Job Suggestions
                    </button>
                    <button
                        className={activeTab === 'resume' ? 'active' : ''}
                        onClick={() => setActiveTab('resume')}
                    >
                        Resume Optimization
                    </button>
                </div>
            </div>

            <div className="career-content">
                {activeTab === 'jobs' && (
                    <div className="jobs-section">
                        <h3>Recommended Positions</h3>
                        <div className="jobs-list">
                            {jobSuggestions.map((job, idx) => (
                                <div key={idx} className="job-card">
                                    <div className="job-header">
                                        <h4>{job.title}</h4>
                                        <div className="job-match">
                                            <span className="match-score">{job.match}% Match</span>
                                        </div>
                                    </div>
                                    <div className="job-company">{job.company}</div>
                                    <div className="job-location">{job.location}</div>
                                    <p className="job-description">{job.description}</p>
                                    <button className="job-apply-btn">View Details</button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'resume' && (
                    <div className="resume-section">
                        <h3>Resume Keyword Analysis</h3>
                        <div className="keywords-present">
                            <h4>Strong Keywords (Present in Resume)</h4>
                            <div className="keywords-list">
                                {resumeKeywords.map((kw, idx) => (
                                    <div key={idx} className="keyword-item present">
                                        <div className="keyword-name">{kw.keyword}</div>
                                        <div className="keyword-score">
                                            <span className="score-value">{kw.score}%</span>
                                            <span className="importance">{kw.importance} Priority</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="keywords-missing">
                            <h4>Suggested Keywords to Add</h4>
                            <div className="keywords-list">
                                {missingKeywords.map((kw, idx) => (
                                    <div key={idx} className="keyword-item missing">
                                        <div className="keyword-name">{kw.keyword}</div>
                                        <div className="keyword-reason">{kw.reason}</div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="resume-tips">
                            <h4>General Tips</h4>
                            <ul>
                                <li>Quantify your achievements with specific metrics</li>
                                <li>Highlight cloud platform experience (AWS, Azure, GCP)</li>
                                <li>Emphasize system design and scalability experience</li>
                                <li>Include CI/CD and DevOps tools</li>
                                <li>Mention leadership and mentoring experience</li>
                            </ul>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CareerGuidance;

