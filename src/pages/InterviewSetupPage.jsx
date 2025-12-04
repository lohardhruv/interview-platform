import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Upload, FileText, Briefcase, Calendar, Clock, Settings } from 'lucide-react'

export default function InterviewSetupPage() {
    const [resumeUrl, setResumeUrl] = useState('')
    const [jobTitle, setJobTitle] = useState('')
    const [companyName, setCompanyName] = useState('')
    const [interviewerName, setInterviewerName] = useState('')
    const [interviewerSurname, setInterviewerSurname] = useState('')
    const [language, setLanguage] = useState('en-US')
    const [strictness, setStrictness] = useState('medium')
    const [duration, setDuration] = useState('30')
    const [questionDepth, setQuestionDepth] = useState('medium')
    const [resumeFile, setResumeFile] = useState(null)
    const [uploading, setUploading] = useState(false)
    const navigate = useNavigate()

    const handleFileChange = async (e) => {
        const file = e.target.files[0]
        if (file) {
            setUploading(true)

            // Upload to Supabase storage
            const fileExt = file.name.split('.').pop()
            const fileName = `${Date.now()}.${fileExt}`

            try {
                const { data, error } = await supabase.storage
                    .from('resumes')
                    .upload(fileName, file)

                if (error) throw error

                const { data: urlData } = supabase.storage
                    .from('resumes')
                    .getPublicUrl(fileName)

                setResumeUrl(urlData.publicUrl)
            } catch (error) {
                console.error('Error uploading file:', error)
            } finally {
                setUploading(false)
            }
        }
    }

    const handleStartInterview = async (e) => {
        e.preventDefault()

        if (!jobTitle || !companyName) {
            alert('Please fill in required fields')
            return
        }

        try {
            // Create interview session
            const { data: { session } } = await supabase.auth.getSession()

            const { data, error } = await supabase
                .from('interviews')
                .insert({
                    user_id: session.user.id,
                    job_title: jobTitle,
                    company_name: companyName,
                    interviewer_name: interviewerName || 'John',
                    interviewer_surname: interviewerSurname || 'Doe',
                    language,
                    strictness,
                    duration: parseInt(duration),
                    question_depth: questionDepth,
                    resume_url: resumeUrl,
                    my_name: session.user.user_metadata?.full_name || 'User',
                    my_surname: '',
                    tts_voice: 'en-US-AriaNeural',
                    speech_language: 'en-US',
                    link_to_resume: resumeUrl
                })
                .select()
                .single()

            if (error) throw error

            // Navigate to interview room
            navigate(`/interview/${data.id}`)
        } catch (error) {
            console.error('Error creating interview:', error)
            alert('Error starting interview. Please try again.')
        }
    }

    return (
        <div className="min-h-screen bg-slate-950 text-white p-8">
            <div className="max-w-3xl mx-auto">
                <div className="mb-10">
                    <h1 className="text-3xl font-semibold mb-2 text-slate-100">Start New Interview</h1>
                    <p className="text-slate-400 text-sm">Configure your interview settings</p>
                </div>

                <form onSubmit={handleStartInterview} className="space-y-5">
                    {/* Resume Section */}
                    <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-lg p-6">
                        <h2 className="text-lg font-medium mb-4 flex items-center gap-2 text-slate-200">
                            <FileText className="w-4 h-4" />
                            Resume
                        </h2>

                        <div className="mb-4">
                            <label className="block text-slate-400 text-sm mb-2">Upload Resume (PDF)</label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <div className="flex-1 border border-dashed border-slate-700 rounded-lg p-6 text-center hover:border-slate-600 transition-colors bg-slate-900/30">
                                    {resumeUrl ? (
                                        <div className="text-emerald-400 text-sm">✓ Resume uploaded</div>
                                    ) : (
                                        <div>
                                            <Upload className="w-6 h-6 mx-auto mb-2 text-slate-500" />
                                            <span className="text-slate-500 text-sm">Click to upload or drag and drop</span>
                                        </div>
                                    )}
                                </div>
                                <input
                                    type="file"
                                    accept=".pdf"
                                    onChange={handleFileChange}
                                    className="hidden"
                                    disabled={uploading}
                                />
                            </label>
                            {uploading && <p className="text-slate-500 text-sm mt-2">Uploading...</p>}
                        </div>

                        <div>
                            <label className="block text-slate-400 text-sm mb-2">Or Enter Resume URL</label>
                            <input
                                type="url"
                                value={resumeUrl}
                                onChange={(e) => setResumeUrl(e.target.value)}
                                placeholder="https://example.com/resume.pdf"
                                className="w-full px-4 py-2.5 bg-slate-900/50 border border-slate-800 text-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-500/50 focus:border-purple-500/50 text-sm"
                            />
                        </div>
                    </div>

                    {/* Job Details */}
                    <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-lg p-6">
                        <h2 className="text-lg font-medium mb-4 flex items-center gap-2 text-slate-200">
                            <Briefcase className="w-4 h-4" />
                            Job Details
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-slate-400 text-sm mb-2">Job Title *</label>
                                <input
                                    type="text"
                                    value={jobTitle}
                                    onChange={(e) => setJobTitle(e.target.value)}
                                    placeholder="e.g. Software Engineer"
                                    required
                                    className="w-full px-4 py-2.5 bg-slate-900/50 border border-slate-800 text-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-500/50 focus:border-purple-500/50 text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-slate-400 text-sm mb-2">Company Name *</label>
                                <input
                                    type="text"
                                    value={companyName}
                                    onChange={(e) => setCompanyName(e.target.value)}
                                    placeholder="e.g. Google"
                                    required
                                    className="w-full px-4 py-2.5 bg-slate-900/50 border border-slate-800 text-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-500/50 focus:border-purple-500/50 text-sm"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Interviewer Details */}
                    <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-lg p-6">
                        <h2 className="text-lg font-medium mb-4 flex items-center gap-2 text-slate-200">
                            <Settings className="w-4 h-4" />
                            Interviewer Details
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div>
                                <label className="block text-slate-400 text-sm mb-2">Interviewer First Name</label>
                                <input
                                    type="text"
                                    value={interviewerName}
                                    onChange={(e) => setInterviewerName(e.target.value)}
                                    placeholder="e.g. John"
                                    className="w-full px-4 py-2.5 bg-slate-900/50 border border-slate-800 text-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-500/50 focus:border-purple-500/50 text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-slate-400 text-sm mb-2">Interviewer Last Name</label>
                                <input
                                    type="text"
                                    value={interviewerSurname}
                                    onChange={(e) => setInterviewerSurname(e.target.value)}
                                    placeholder="e.g. Doe"
                                    className="w-full px-4 py-2.5 bg-slate-900/50 border border-slate-800 text-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-500/50 focus:border-purple-500/50 text-sm"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-slate-400 text-sm mb-2">Interview Language</label>
                            <select
                                value={language}
                                onChange={(e) => setLanguage(e.target.value)}
                                className="w-full px-4 py-2.5 bg-slate-900/50 border border-slate-800 text-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-500/50 focus:border-purple-500/50 text-sm"
                            >
                                <option value="en-US">English (US)</option>
                                <option value="en-GB">English (UK)</option>
                                <option value="es-ES">Spanish</option>
                                <option value="fr-FR">French</option>
                                <option value="de-DE">German</option>
                            </select>
                        </div>
                    </div>

                    {/* Interview Settings */}
                    <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-lg p-6">
                        <h2 className="text-lg font-medium mb-4 flex items-center gap-2 text-slate-200">
                            <Calendar className="w-4 h-4" />
                            Interview Settings
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div>
                                <label className="block text-slate-400 text-sm mb-2 flex items-center gap-2">
                                    <Clock className="w-3 h-3" />
                                    Duration (minutes)
                                </label>
                                <select
                                    value={duration}
                                    onChange={(e) => setDuration(e.target.value)}
                                    className="w-full px-4 py-2.5 bg-slate-900/50 border border-slate-800 text-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-500/50 focus:border-purple-500/50 text-sm"
                                >
                                    <option value="15">15 minutes</option>
                                    <option value="30">30 minutes</option>
                                    <option value="45">45 minutes</option>
                                    <option value="60">60 minutes</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-slate-400 text-sm mb-2">Question Depth</label>
                                <select
                                    value={questionDepth}
                                    onChange={(e) => setQuestionDepth(e.target.value)}
                                    className="w-full px-4 py-2.5 bg-slate-900/50 border border-slate-800 text-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-500/50 focus:border-purple-500/50 text-sm"
                                >
                                    <option value="basic">Basic</option>
                                    <option value="medium">Medium</option>
                                    <option value="advanced">Advanced</option>
                                    <option value="expert">Expert</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-slate-400 text-sm mb-2">Interviewer Strictness</label>
                            <select
                                value={strictness}
                                onChange={(e) => setStrictness(e.target.value)}
                                className="w-full px-4 py-2.5 bg-slate-900/50 border border-slate-800 text-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-500/50 focus:border-purple-500/50 text-sm"
                            >
                                <option value="relaxed">Relaxed</option>
                                <option value="medium">Medium</option>
                                <option value="strict">Strict</option>
                                <option value="very-strict">Very Strict</option>
                            </select>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="w-full py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg font-medium hover:from-purple-700 hover:to-purple-800 transition-all shadow-lg hover:shadow-purple-500/20"
                    >
                        Start Interview
                    </button>
                </form>
            </div>
        </div>
    )
}


