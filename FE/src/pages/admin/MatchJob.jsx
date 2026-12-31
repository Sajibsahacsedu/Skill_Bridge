import React, { useState, useEffect, useMemo } from "react";
import { message } from "antd";
import Layout from "../../components/layout/Layout";
import { useAuth } from "../../context/Auth";
import {
  Briefcase,
  MapPin,
  DollarSign,
  Check,
  X,
  Star,
  ChevronRight,
  Search,
  Sparkles,
  Target,
  TrendingUp,
  ExternalLink,
  Compass,
} from "lucide-react";
import Lottie from "lottie-react";
import SearchingProfileAnimation from "../../assets/searching for profile.json";
import { useNavigate } from "react-router-dom";

const RESOURCE_LIBRARY = [
  {
    keyword: "react",
    title: "React 18 Crash Course",
    provider: "Traversy Media",
    type: "YouTube",
    link: "https://www.youtube.com/watch?v=LlvBzyy-558",
    description: "Build a complete UI with hooks, context, and modern patterns in under 2 hours.",
  },
  {
    keyword: "python",
    title: "Python Skill Track",
    provider: "DataCamp",
    type: "Interactive",
    link: "https://app.datacamp.com/learn/skill-tracks/python-programmer",
    description: "Hands-on challenges that reinforce core syntax, data wrangling, and automation.",
  },
  {
    keyword: "ml",
    title: "Machine Learning Specialization",
    provider: "DeepLearning.AI & Coursera",
    type: "Course",
    link: "https://www.coursera.org/specializations/machine-learning-introduction",
    description: "Structured curriculum that covers ML math, experiments, and deployment best practices.",
  },
  {
    keyword: "aws",
    title: "AWS Skill Builder Roadmap",
    provider: "AWS Training",
    type: "Learning Path",
    link: "https://skillbuilder.aws/learning-plans",
    description: "Official cloud practitioner-to-pro learning paths with labs and certification prep.",
  },
  {
    keyword: "css",
    title: "Learn CSS",
    provider: "web.dev",
    type: "Course",
    link: "https://web.dev/learn/css",
    description: "Layout, selectors, responsive design and more, explained step by step.",
  },
  {
    keyword: "html",
    title: "Learn HTML",
    provider: "web.dev",
    type: "Course",
    link: "https://web.dev/learn/html",
    description: "Page structure, forms and accessible markup from the basics.",
  },
  {
    keyword: "typescript",
    title: "TypeScript Handbook",
    provider: "TypeScript",
    type: "Guide",
    link: "https://www.typescriptlang.org/docs/handbook/intro.html",
    description: "The official guide to types, interfaces and generics.",
  },
  {
    keyword: "node",
    title: "Learn Node.js",
    provider: "Node.js",
    type: "Guide",
    link: "https://nodejs.org/en/learn",
    description: "Official introduction to building servers with JavaScript.",
  },
  {
    keyword: "express",
    title: "Express Getting Started",
    provider: "Express",
    type: "Guide",
    link: "https://expressjs.com/en/starter/installing.html",
    description: "Set up an Express app, routes and middleware.",
  },
  {
    keyword: "mongodb",
    title: "MongoDB University",
    provider: "MongoDB",
    type: "Course",
    link: "https://learn.mongodb.com/",
    description: "Free official courses on data modelling and queries.",
  },
  {
    keyword: "docker",
    title: "Docker Get Started",
    provider: "Docker",
    type: "Guide",
    link: "https://docs.docker.com/get-started/",
    description: "Build, run and share your first containers.",
  },
  {
    keyword: "kubernetes",
    title: "Kubernetes Tutorials",
    provider: "Kubernetes",
    type: "Tutorial",
    link: "https://kubernetes.io/docs/tutorials/",
    description: "Deploy, scale and update an app on a cluster.",
  },
  {
    keyword: "sql",
    title: "SQLBolt",
    provider: "SQLBolt",
    type: "Interactive",
    link: "https://sqlbolt.com/",
    description: "Short interactive SQL lessons in the browser.",
  },
];

function MatchJob() {
  const [jobs, setJobs] = useState([]);
  const [summary, setSummary] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const { auth } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!auth?.user?.id) {
      return;
    }

    const fetchMatchedJobs = async () => {
      setIsLoading(true);

      try {
        const response = await fetch(
          `${import.meta.env.VITE_APP_API}/api/jobseeker/matchJob/${auth?.user?.id}`,
          {
            credentials: "include",
          }
        );
        
        if (response.ok) {
          const data = await response.json();
          setSummary(data.summary || null);
          setJobs(data.matches || []);
          setSuggestions(data.suggestions || []);
          message.success('Updated job insights ready!');
        } else {
          const err = await response.json().catch(() => ({}));
          message.error(err.detail || 'Failed to fetch matched jobs');
        }
      } catch (error) {
        console.error('Error fetching matched jobs:', error);
        message.error('Error fetching matched jobs');
      } finally {
        setIsLoading(false);
      }
    };

    fetchMatchedJobs();
  }, [auth?.user?.id]);

  const normalizeScore = (score) => {
    if (score <= 1) return score;
    return score / 100;
  };

  const getMatchScoreColor = (score) => {
    const normalized = normalizeScore(score);
    if (normalized >= 0.7) return "text-green-600";
    if (normalized >= 0.4) return "text-amber-600";
    return "text-red-600";
  };

  const getMatchScoreBg = (score) => {
    const normalized = normalizeScore(score);
    if (normalized >= 0.7) return "bg-emerald-100";
    if (normalized >= 0.4) return "bg-amber-100";
    return "bg-red-100";
  };

  const getMatchScoreBarColor = (score) => {
    const normalized = normalizeScore(score);
    if (normalized >= 0.7) return "bg-emerald-500";
    if (normalized >= 0.4) return "bg-amber-400";
    return "bg-red-500";
  };

  // Function to format salary
  const formatSalary = (salary) => {
    if (!salary || salary === "0.0") return "Not specified";
    return `$${parseFloat(salary).toLocaleString()}`;
  };

  // Function to handle apply button click
  const handleApplyClick = (jobId) => {
    // Navigate to GenAssesment page with job ID as state
    navigate('/genAssesment', { state: { jobId } });
  };

  const totalMatches = useMemo(() => summary?.total_matches ?? jobs.length, [summary, jobs]);
  const averageMatch = summary?.average_match_percentage ?? 0;
  const detectedSkills = summary?.user_skills || [];
  const missingSkills = summary?.top_missing_skills || [];
  const prioritySkill = missingSkills[0] || "your target skill";

  const recommendedResources = useMemo(() => {
    if (!missingSkills.length) {
      return RESOURCE_LIBRARY.slice(0, 3);
    }
    // Compare whole words ("Node.js" -> "node"), so "html" does not match "ml"
    const matches = missingSkills
      .map((skill) => {
        const words = skill.toLowerCase().replace("machine learning", "ml").split(/[^a-z0-9+#]+/);
        return RESOURCE_LIBRARY.find((resource) => words.includes(resource.keyword));
      })
      .filter(Boolean);
    return [...new Set(matches)].slice(0, 4);
  }, [missingSkills]);

  const recoveryFlow = useMemo(
    () => [
      {
        label: "Discover",
        title: "Audit the exact gap",
        description: `Re-read each target role and note what ${prioritySkill} proficiency is expected.`,
        tip: "Use the Skills to Develop list above to prioritize by demand and urgency.",
        icon: Search,
      },
      {
        label: "Plan",
        title: "Pick focused resources",
        description: `Block 30–45 minute daily sessions around one resource: ${
          recommendedResources[0]?.title || "a curated course"
        }.`,
        tip: "Favor project-based lessons where you build something tangible.",
        icon: Target,
      },
      {
        label: "Build",
        title: "Produce proof of work",
        description: `Clone a job-relevant feature that showcases ${prioritySkill} (dashboard, automation, etc.).`,
        tip: "Host the demo on GitHub or a sandbox link you can share with recruiters.",
        icon: TrendingUp,
      },
      {
        label: "Broadcast",
        title: "Close the loop with a story",
        description: "Summarize the challenge, approach, and metrics in your CV or LinkedIn portfolio.",
        tip: "Use STAR format so the hiring team instantly sees impact.",
        icon: Check,
      },
    ],
    [prioritySkill, recommendedResources]
  );

  const SummaryCard = ({ title, value, subtext, icon: Icon, accent = "purple" }) => {
    const accentMap = {
      purple: "from-emerald-500/10 to-emerald-500/5 text-emerald-600 border-emerald-100",
      indigo: "from-sky-500/10 to-sky-500/5 text-sky-600 border-sky-100",
      green: "from-teal-500/10 to-teal-500/5 text-teal-600 border-teal-100",
      amber: "from-lime-500/10 to-lime-500/5 text-lime-600 border-lime-100",
    };

    const scheme = accentMap[accent] || accentMap.purple;

    return (
      <div className={`bg-white border-l-4 rounded-2xl p-5 shadow-sm bg-gradient-to-br ${scheme}`}>
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-medium text-gray-500">{title}</p>
          {Icon && <Icon className="h-5 w-5 text-current" />}
        </div>
        <p className="text-3xl font-semibold text-gray-900">{value}</p>
        {subtext && <p className="text-sm text-gray-600 mt-1">{subtext}</p>}
      </div>
    );
  };

  const SkillChips = ({ items = [], emptyLabel }) => {
    if (!items.length) {
      return <p className="text-sm text-gray-500">{emptyLabel}</p>;
    }
    return (
      <div className="flex flex-wrap gap-2">
        {items.map((skill, index) => (
          <span
            key={`${skill}-${index}`}
            className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs border border-gray-200"
          >
            {skill}
          </span>
        ))}
      </div>
    );
  };

  const topRecommendations = useMemo(() => jobs.slice(0, 3), [jobs]);

  const renderSystemRecommendationCard = (job) => {
    const percentage = Math.round(job.match_percentage ?? job.match_score * 100);
    return (
      <div key={job.job_id} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div>
            <p className="text-sm font-semibold text-gray-900">{job.title}</p>
            <p className="text-xs text-gray-500">{job.company_name}</p>
          </div>
          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getMatchScoreBg(job.match_score ?? job.match_percentage)} ${getMatchScoreColor(job.match_score ?? job.match_percentage)}`}>
            {percentage}% match
          </span>
        </div>
        <div className="flex items-center text-gray-600 text-sm mb-3">
          <MapPin className="h-4 w-4 mr-1 text-emerald-500" />
          {job.location || "Remote"}
        </div>
        <div className="text-xs text-gray-500 mb-3">{job.match_summary}</div>
        <div className="flex flex-wrap gap-2 mb-4">
          {(job.matched_skills || []).slice(0, 3).map((skill) => (
            <span key={skill} className="px-2 py-1 bg-green-50 text-green-600 rounded-full text-[11px]">
              {skill}
            </span>
          ))}
        </div>
        <button
          onClick={() => window.scrollTo({ top: document.body.scrollHeight / 3, behavior: "smooth" })}
          className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors"
        >
          View Details
        </button>
      </div>
    );
  };

  return (
    <Layout>
      <div className="min-h-screen bg-white pt-28 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          

          {summary && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
              <SummaryCard
                title="Total Matches"
                value={totalMatches}
                subtext="Roles aligned with your CV"
                icon={Briefcase}
                accent="purple"
              />
              <SummaryCard
                title="Average Match"
                value={`${Math.round(averageMatch)}%`}
                subtext="Based on skill overlap"
                icon={TrendingUp}
                accent="green"
              />
              <SummaryCard
                title="Skills Detected"
                value={detectedSkills.length}
                subtext="From your latest CV"
                icon={Star}
                accent="indigo"
              />
              <SummaryCard
                title="Priority Gaps"
                value={missingSkills.length}
                subtext="Focus areas to level up"
                icon={Target}
                accent="amber"
              />
            </div>
          )}

          {summary && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
              <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Your Strongest Skills</h3>
                    <p className="text-sm text-gray-500">Pulled directly from your AI-parsed CV</p>
                  </div>
                  <Sparkles className="h-5 w-5 text-emerald-500" />
                </div>
                <SkillChips items={detectedSkills} emptyLabel="No skills detected in CV yet." />
              </div>

              <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Skills to Develop</h3>
                    <p className="text-sm text-gray-500">Highlighted from job descriptions</p>
                  </div>
                  <Compass className="h-5 w-5 text-sky-500" />
                </div>
                <SkillChips items={missingSkills} emptyLabel="You're matching most requirements already!" />
              </div>
            </div>
          )}

          {recommendedResources.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
              <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Skill-Gap Recovery Resources</h3>
                    <p className="text-sm text-gray-500">
                      Links to help you learn your missing skills.
                    </p>
                  </div>
                  <ExternalLink className="h-5 w-5 text-blue-500" />
                </div>
                <div className="space-y-4">
                  {recommendedResources.map((resource) => (
                    <a
                      key={resource.title}
                      href={resource.link}
                      target="_blank"
                      rel="noreferrer"
                      className="block border border-gray-100 rounded-2xl p-4 hover:border-emerald-300 hover:shadow-lg transition"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-semibold text-gray-900">{resource.title}</p>
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-full text-xs font-medium">
                          {resource.type}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mb-2">{resource.provider}</p>
                      <p className="text-sm text-gray-600 mb-2">{resource.description}</p>
                      <div className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                        Open resource
                        <ExternalLink className="h-3 w-3" />
                      </div>
                    </a>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Flow to Close the Gap</h3>
                    <p className="text-sm text-gray-500">
                      Follow this quick plan to get interview-ready.
                    </p>
                  </div>
                  <Target className="h-5 w-5 text-emerald-500" />
                </div>
                <div className="space-y-6">
                  {recoveryFlow.map((step, index) => {
                    const IconComponent = step.icon;
                    return (
                      <div key={step.label} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className="w-10 h-10 rounded-full border-2 border-emerald-300 flex items-center justify-center text-emerald-600 text-sm font-semibold bg-emerald-50">
                            {index + 1}
                          </div>
                          {index < recoveryFlow.length - 1 && <div className="flex-1 w-px bg-emerald-100"></div>}
                        </div>
                        <div className="flex-1">
                          <p className="text-xs uppercase tracking-wide text-gray-500">{step.label}</p>
                          <div className="flex items-center gap-2">
                            <h4 className="text-base font-semibold text-gray-900">{step.title}</h4>
                            {IconComponent && <IconComponent className="h-4 w-4 text-emerald-500" />}
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{step.description}</p>
                          <p className="text-xs text-gray-500 italic">{step.tip}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}


          {isLoading ? (
            <div className="flex justify-center items-center h-72">
              <div className="flex flex-col items-center gap-6">
                <Lottie
                  animationData={SearchingProfileAnimation}
                  loop
                  autoplay
                  className="w-64 max-w-full drop-shadow-lg"
                />
                <p className="text-gray-600 text-lg font-medium">Matching jobs for your profile...</p>
              </div>
            </div>
          ) : jobs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {jobs.map((job) => (
                <div
                  key={job.job_id}
                  className="bg-white rounded-2xl shadow-lg overflow-hidden border border-emerald-200/70 flex flex-col h-full transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
                >
                  {/* Match Score Banner */}
                  <div className={`h-2 ${getMatchScoreBarColor(job.match_score ?? job.match_percentage)}`}></div>
                  
                  <div className="p-6 flex flex-col h-full">
                    {/* Header */}
                    <div className="flex justify-between items-start mb-4">
                      <h2 className="text-xl font-bold text-gray-800 truncate max-w-[70%]">
                        {job.title || "Untitled Position"}
                      </h2>
                      <div className={`px-3 py-1 rounded-full ${getMatchScoreBg(job.match_score ?? job.match_percentage)} ${getMatchScoreColor(job.match_score ?? job.match_percentage)} text-sm font-medium`}>
                        {Math.round(job.match_percentage ?? (job.match_score * 100))}% Match
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mb-4">{job.match_summary}</p>
                    
                    {/* Company Info */}
                    <div className="flex items-center text-gray-600 mb-4">
                      <Briefcase className="h-4 w-4 mr-2" />
                      <span className="truncate">{job.company_name || "Company not specified"}</span>
                    </div>
                    
                    {/* Location & Salary */}
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="flex items-center text-gray-600">
                        <MapPin className="h-4 w-4 mr-2 text-emerald-500" />
                        <span className="truncate">{job.location || "Remote"}</span>
                      </div>
                      <div className="flex items-center text-gray-600">
                        <DollarSign className="h-4 w-4 mr-2 text-green-500" />
                        <span className="truncate">{formatSalary(job.salary)}</span>
                      </div>
                    </div>
                    
                    {/* Skills Section */}
                    <div className="space-y-4">
                      {/* Matched Skills */}
                      {job.matched_skills && job.matched_skills.length > 0 && (
                        <div>
                          <h3 className="text-sm font-medium text-gray-700 uppercase tracking-wider mb-2 flex items-center">
                            <Check className="h-4 w-4 mr-2 text-green-500" />
                            Matched Skills
                          </h3>
                          <div className="flex flex-wrap gap-2">
                            {job.matched_skills.map((skill, index) => (
                              <span
                                key={index}
                                className="px-3 py-1 bg-green-100 text-green-600 rounded-full text-xs border border-green-200"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Missing Skills */}
                      {job.missing_skills && job.missing_skills.length > 0 && (
                        <div>
                          <h3 className="text-sm font-medium text-gray-700 uppercase tracking-wider mb-2 flex items-center">
                            <X className="h-4 w-4 mr-2 text-red-500" />
                            Skills to Develop
                          </h3>
                          <div className="flex flex-wrap gap-2">
                            {job.missing_skills.map((skill, index) => (
                              <span
                                key={index}
                                className="px-3 py-1 bg-red-100 text-red-600 rounded-full text-xs border border-red-200"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {/* Description */}
                    {job.description && (
                      <div className="mt-4 text-gray-600 text-sm">
                        <p>{job.description}</p>
                      </div>
                    )}
                    
                    {/* Apply Button */}
                    <div className="mt-auto pt-6 border-t border-emerald-50">
                      <button 
                        onClick={() => {
                          const allSkills = [
                            ...(job.matched_skills || []),
                            ...(job.missing_skills || [])
                          ];
                          window.location.href = `/assesment?skills=${encodeURIComponent(allSkills.join(','))}`;
                        }}
                        className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-colors duration-300 flex items-center justify-center gap-2"
                      >
                        Apply Now
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-lg p-8 text-center border border-emerald-100">
              <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="h-10 w-10 text-emerald-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">No Direct Matches Yet</h2>
              <p className="text-gray-600 mb-6">
                We couldn't find any jobs matching your profile. Keep your CV updated and review the AI recommendations above to explore more opportunities.
              </p>
              <button
                onClick={() => navigate('/adminProfile')}
                className="px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-all shadow-md hover:shadow-lg"
              >
                Update Profile
              </button>
            </div>
          )}

          {suggestions.length > 0 && (
            <div className="bg-gradient-to-br from-white via-emerald-50/60 to-white border border-emerald-100 rounded-3xl p-6 mt-12 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">AI Job Recommendations</h2>
                  <p className="text-sm text-gray-500">Additional leads from LinkedIn, BD Jobs, and Glassdoor</p>
                </div>
                <div className="text-xs uppercase tracking-widest text-emerald-600 font-semibold bg-white/70 px-3 py-1 rounded-full flex items-center gap-1">
                  <Sparkles className="h-4 w-4 text-emerald-500" />
                  Powered by Gemini
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {suggestions.map((suggestion, index) => (
                  <div
                    key={`${suggestion.title}-${index}`}
                    className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:-translate-y-1 hover:shadow-lg transition"
                  >
                    <div className="flex items-center justify-between mb-3 text-sm text-gray-500">
                      <span className="font-semibold text-emerald-600">{suggestion.source}</span>
                      <span># {index + 1}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">{suggestion.title}</h3>
                    <p className="text-sm text-gray-500 mb-3">{suggestion.company}</p>
                    <p className="text-sm text-gray-600 mb-4">{suggestion.summary}</p>
                    {suggestion.key_skills?.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {suggestion.key_skills.slice(0, 4).map((skill) => (
                          <span key={skill} className="px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs">
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}
                    <button
                      onClick={() => suggestion.url && window.open(suggestion.url, "_blank", "noreferrer")}
                      disabled={!suggestion.url}
                      className={`w-full py-2 px-4 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                        suggestion.url
                          ? "bg-blue-600 text-white hover:bg-blue-700"
                          : "bg-gray-100 text-gray-400 cursor-not-allowed"
                      }`}
                    >
                      View on {suggestion.source}
                      <ExternalLink className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default MatchJob;
