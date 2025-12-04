import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Brain, MessageSquare, Heart, Zap, Target, Clock } from 'lucide-react';

const FeedbackAnalysis = ({ feedback }) => {
    const [showFeedback, setShowFeedback] = useState(false);
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        if (feedback) {
            setShowFeedback(true);
            // Keep open longer for detailed analysis
            const timer = setTimeout(() => setShowFeedback(false), 10000);
            return () => clearTimeout(timer);
        }
    }, [feedback]);

    if (!feedback || !showFeedback) return null;

    const getScoreColor = (score) => {
        if (score >= 80) return '#10b981'; // green
        if (score >= 60) return '#f59e0b'; // amber
        return '#ef4444'; // red
    };

    const getScoreLabel = (score) => {
        if (score >= 80) return 'Excellent';
        if (score >= 60) return 'Good';
        return 'Needs Improvement';
    };

    const getSentimentColor = (sentiment) => {
        if (sentiment === 'positive') return '#10b981';
        if (sentiment === 'negative') return '#ef4444';
        return '#6b7280';
    };

    const coreMetrics = [
        { key: 'clarity', label: 'Clarity', icon: <MessageSquare className="w-4 h-4" /> },
        { key: 'tone', label: 'Tone', icon: <Heart className="w-4 h-4" /> },
        { key: 'confidence', label: 'Confidence', icon: <TrendingUp className="w-4 h-4" /> },
        { key: 'technicalAccuracy', label: 'Technical', icon: <Target className="w-4 h-4" /> },
    ];

    const advancedMetrics = [
        { key: 'sentimentScore', label: 'Sentiment', icon: <Heart className="w-4 h-4" /> },
        { key: 'emotionalIntelligence', label: 'Emotional IQ', icon: <Brain className="w-4 h-4" /> },
        { key: 'relevanceScore', label: 'Relevance', icon: <Zap className="w-4 h-4" /> },
        { key: 'concisenessScore', label: 'Conciseness', icon: <Clock className="w-4 h-4" /> },
        { key: 'enthusiasmScore', label: 'Enthusiasm', icon: <Zap className="w-4 h-4" /> },
        { key: 'pacingScore', label: 'Pacing', icon: <Clock className="w-4 h-4" /> },
    ];

    return (
        <div className="feedback-analysis-enhanced">
            <div className="feedback-header">
                <div>
                    <h3 className="text-sm font-semibold text-slate-200">Live Feedback</h3>
                </div>
                <button onClick={() => setShowFeedback(false)} className="close-feedback text-slate-400 hover:text-slate-200">×</button>
            </div>

            {/* Sentiment Indicator - Minimal */}
            <div className="sentiment-indicator mb-3">
                <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs text-slate-400">Sentiment</span>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium`} style={{
                        backgroundColor: `${getSentimentColor(feedback.sentiment)}20`,
                        color: getSentimentColor(feedback.sentiment)
                    }}>
                        {feedback.sentiment || 'neutral'}
                    </span>
                </div>
                <div className="sentiment-bar">
                    <div
                        className="sentiment-fill"
                        style={{
                            width: `${feedback.sentimentScore || 50}%`,
                            backgroundColor: getSentimentColor(feedback.sentiment)
                        }}
                    ></div>
                </div>
            </div>

            {/* Tabs - Minimal */}
            <div className="feedback-tabs mb-3">
                <button
                    onClick={() => setActiveTab('overview')}
                    className={activeTab === 'overview' ? 'active' : ''}
                >
                    Core
                </button>
                <button
                    onClick={() => setActiveTab('advanced')}
                    className={activeTab === 'advanced' ? 'active' : ''}
                >
                    Details
                </button>
            </div>

            {/* Core Metrics */}
            {activeTab === 'overview' && (
                <div className="feedback-scores">
                    {coreMetrics.map(metric => {
                        const score = feedback[metric.key] || 50;
                        return (
                            <div key={metric.key} className="score-item-enhanced">
                                <div className="score-label">
                                    <div className="flex items-center gap-2">
                                        {metric.icon}
                                        <span>{metric.label}</span>
                                    </div>
                                    <span className="score-value" style={{ color: getScoreColor(score) }}>
                                        {score}/100
                                    </span>
                                </div>
                                <div className="score-bar">
                                    <div
                                        className="score-progress"
                                        style={{ width: `${score}%`, backgroundColor: getScoreColor(score) }}
                                    ></div>
                                </div>
                                <span className="score-status">{getScoreLabel(score)}</span>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Advanced Metrics */}
            {activeTab === 'advanced' && (
                <div className="feedback-scores">
                    {advancedMetrics.map(metric => {
                        const score = feedback[metric.key] || 50;
                        return (
                            <div key={metric.key} className="score-item-enhanced">
                                <div className="score-label">
                                    <div className="flex items-center gap-2">
                                        {metric.icon}
                                        <span>{metric.label}</span>
                                    </div>
                                    <span className="score-value" style={{ color: getScoreColor(score) }}>
                                        {score}/100
                                    </span>
                                </div>
                                <div className="score-bar">
                                    <div
                                        className="score-progress"
                                        style={{ width: `${score}%`, backgroundColor: getScoreColor(score) }}
                                    ></div>
                                </div>
                                <span className="score-status">{getScoreLabel(score)}</span>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Minimal Suggestions */}
            {feedback.suggestions && feedback.suggestions.length > 0 && (
                <div className="feedback-suggestions mt-3">
                    <h4 className="text-xs font-semibold text-slate-400 mb-2">Tips</h4>
                    <ul>
                        {feedback.suggestions.slice(0, 2).map((suggestion, idx) => (
                            <li key={idx} className="text-xs text-slate-300"><span className="bullet">•</span> {suggestion}</li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default FeedbackAnalysis;
