import React, { useState, useMemo } from "react";
import { Radar } from "react-chartjs-2";
import {
    Chart as ChartJS,
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend,
} from "chart.js";

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

// Helper: safe number formatter
const toNumber = (v) => (typeof v === "number" ? v : Number(v) || 0);

export default function AnalyticsDashboard({ sessionHistory = [], overallStats = {} }) {
    const [activeTab, setActiveTab] = useState("overview");

    const technicalStats = overallStats?.technicalSkills || {};
    const softStats = overallStats?.softSkills || {};

    const technicalData = useMemo(
        () => ({
            labels: ["Problem Solving", "Technical Knowledge", "Code Quality", "Architecture", "Testing"],
            datasets: [
                {
                    label: "Current Session",
                    data: [
                        toNumber(technicalStats.problemSolving),
                        toNumber(technicalStats.technicalKnowledge),
                        toNumber(technicalStats.codeQuality),
                        toNumber(technicalStats.architecture),
                        toNumber(technicalStats.testing),
                    ],
                    backgroundColor: "rgba(99,102,241,0.12)", // indigo-500 translucent
                    borderColor: "rgba(99,102,241,0.95)",
                    borderWidth: 2,
                    pointRadius: 4,
                },
            ],
        }),
        [technicalStats]
    );

    const softSkillsData = useMemo(
        () => ({
            labels: ["Communication", "Confidence", "Clarity", "Professionalism", "Adaptability"],
            datasets: [
                {
                    label: "Current Session",
                    data: [
                        toNumber(softStats.communication),
                        toNumber(softStats.confidence),
                        toNumber(softStats.clarity),
                        toNumber(softStats.professionalism),
                        toNumber(softStats.adaptability),
                    ],
                    backgroundColor: "rgba(79,70,229,0.10)",
                    borderColor: "rgba(236,72,153,0.95)", // pinkish border for contrast
                    borderWidth: 2,
                    pointRadius: 4,
                },
            ],
        }),
        [softStats]
    );

    const chartOptions = useMemo(
        () => ({
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: "top" },
                tooltip: { enabled: true },
            },
            scales: {
                r: {
                    beginAtZero: true,
                    max: 100,
                    ticks: { stepSize: 20, backdropColor: "transparent" },
                    grid: { color: "rgba(15,23,42,0.06)" },
                    pointLabels: { font: { size: 12 } },
                },
            },
        }),
        []
    );

    const overallScore = toNumber(overallStats?.overallScore);
    const questionsAnswered = toNumber(overallStats?.questionsAnswered);
    const avgResponseTime = overallStats?.avgResponseTime ?? 0;
    const sessionDuration = overallStats?.sessionDuration ?? "0:00";

    return (
        <div className="max-w-6xl mx-auto p-6">
            <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-3xl font-semibold leading-tight text-white">Session Analytics</h1>
                    <p className="mt-1 text-sm text-white">Quick overview and detailed breakdown of your interview session.</p>
                </div>

                <nav className="flex items-center gap-2 bg-white shadow-sm rounded-lg p-1">
                    {[
                        { id: "overview", label: "Overview" },
                        { id: "technical", label: "Technical Skills" },
                        { id: "soft", label: "Soft Skills" },
                        { id: "history", label: "History" },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            aria-pressed={activeTab === tab.id}
                            className={`px-3 py-2 text-sm font-medium rounded-md transition-all focus:outline-none focus:ring-2 focus:ring-indigo-400 ${activeTab === tab.id
                                ? "bg-indigo-600 text-white shadow"
                                : "text-slate-600 hover:bg-slate-50"
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </nav>
            </header>

            <main className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left column: overview & stats */}
                <section className="lg:col-span-1 space-y-6">
                    <div className="bg-white rounded-2xl p-5 shadow-sm">
                        <h2 className="text-lg font-medium text-slate-700">Summary</h2>
                        <div className="mt-4 grid grid-cols-2 gap-4">
                            <div className="col-span-2 sm:col-span-1">
                                <div className="text-xs uppercase text-slate-500">Overall Score</div>
                                <div className="flex items-baseline gap-3 mt-1">
                                    <div className="text-3xl font-bold text-indigo-600">{overallScore || 0}</div>
                                    <div className="text-sm text-slate-500">/ 100</div>
                                </div>

                                <div className="w-full h-3 bg-slate-100 rounded-full mt-3">
                                    <div
                                        className="h-3 rounded-full shadow-inner"
                                        style={{ width: `${Math.min(Math.max(overallScore, 0), 100)}%`, background: "linear-gradient(90deg,#6366f1,#ec4899)" }}
                                        aria-hidden
                                    />
                                </div>
                                <div className="mt-2 text-xs text-slate-500">Questions answered: <strong>{questionsAnswered}</strong></div>
                            </div>

                            <div className="col-span-2 sm:col-span-1">
                                <div className="text-xs uppercase text-slate-500">Time</div>
                                <div className="mt-1 text-sm font-semibold text-slate-700">{sessionDuration}</div>
                                <div className="mt-2 text-xs text-slate-500">Avg response time: <strong>{avgResponseTime}s</strong></div>

                                <div className="mt-4">
                                    <button className="px-3 py-2 rounded-md bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700">Export Report</button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* quick metrics */}
                    <div className="bg-white rounded-2xl p-4 shadow-sm">
                        <h3 className="text-sm font-medium text-slate-700 mb-3">Quick Metrics</h3>
                        <div className="grid grid-cols-1 gap-3">
                            <div className="flex items-center justify-between">
                                <div className="text-sm text-slate-600">Questions</div>
                                <div className="text-sm font-semibold">{questionsAnswered}</div>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="text-sm text-slate-600">Session Duration</div>
                                <div className="text-sm font-semibold">{sessionDuration}</div>
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="text-sm text-slate-600">Avg Response</div>
                                <div className="text-sm font-semibold">{avgResponseTime}s</div>
                            </div>
                        </div>
                    </div>

                    {/* history preview */}
                    <div className="bg-white rounded-2xl p-4 shadow-sm">
                        <h3 className="text-sm font-medium text-slate-700 mb-3">Recent Sessions</h3>
                        <div className="space-y-3 max-h-52 overflow-auto pr-2">
                            {sessionHistory && sessionHistory.length > 0 ? (
                                sessionHistory.slice(0, 6).map((s, i) => (
                                    <div key={i} className="flex items-center justify-between gap-3">
                                        <div>
                                            <div className="text-sm font-medium text-slate-700">{s.title || `Session ${i + 1}`}</div>
                                            <div className="text-xs text-slate-500">{s.date || "—"} • {s.duration || "—"}</div>
                                        </div>
                                        <div className="text-sm font-semibold text-indigo-600">{s.overallScore ?? 0}</div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-xs text-slate-400">No recent sessions to show.</div>
                            )}
                        </div>
                    </div>
                </section>

                {/* Right column: charts and history list */}
                <section className="lg:col-span-2 space-y-6">
                    {activeTab === "overview" && (
                        <div className="bg-white rounded-2xl p-6 shadow-sm">
                            <h2 className="text-lg font-medium text-slate-700 mb-4">Overview</h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="p-4 rounded-xl border border-slate-100">
                                    <h4 className="text-sm font-medium text-slate-600">Technical Snapshot</h4>
                                    <div className="h-64 mt-4">
                                        <Radar data={technicalData} options={chartOptions} />
                                    </div>
                                </div>

                                <div className="p-4 rounded-xl border border-slate-100">
                                    <h4 className="text-sm font-medium text-slate-600">Soft Skills Snapshot</h4>
                                    <div className="h-64 mt-4">
                                        <Radar data={softSkillsData} options={chartOptions} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === "technical" && (
                        <div className="bg-white rounded-2xl p-6 shadow-sm">
                            <h2 className="text-lg font-medium text-slate-700 mb-4">Technical Skills</h2>
                            <div className="h-96">
                                <Radar data={technicalData} options={chartOptions} />
                            </div>
                        </div>
                    )}

                    {activeTab === "soft" && (
                        <div className="bg-white rounded-2xl p-6 shadow-sm">
                            <h2 className="text-lg font-medium text-slate-700 mb-4">Soft Skills</h2>
                            <div className="h-96">
                                <Radar data={softSkillsData} options={chartOptions} />
                            </div>
                        </div>
                    )}

                    {activeTab === "history" && (
                        <div className="bg-white rounded-2xl p-6 shadow-sm">
                            <h2 className="text-lg font-medium text-slate-700 mb-4">Session History</h2>

                            <div className="divide-y divide-slate-100">
                                {sessionHistory && sessionHistory.length > 0 ? (
                                    sessionHistory.map((s, i) => (
                                        <div key={i} className="py-3 flex items-center justify-between">
                                            <div>
                                                <div className="text-sm font-medium text-slate-700">{s.title || `Session ${i + 1}`}</div>
                                                <div className="text-xs text-slate-500">{s.date || "—"} • {s.duration || "—"} • {s.questionsCount || 0} questions</div>
                                            </div>

                                            <div className="text-right">
                                                <div className="text-sm font-semibold text-indigo-600">{s.overallScore ?? 0}</div>
                                                <div className="text-xs text-slate-500">Avg resp: {s.avgResponseTime ?? "—"}s</div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="py-6 text-center text-sm text-slate-400">No session history yet.</div>
                                )}
                            </div>
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}
