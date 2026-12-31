import React, { useEffect, useMemo, useState } from "react";
import { message } from "antd";
import Layout from "../../components/layout/Layout";
import { useAuth } from "../../context/Auth";
import { parseUtcDate } from "../../lib/utils";
import {
  Target,
  Sparkles,
  Layers,
  BookOpen,
  Rocket,
  Download,
  Copy,
  Loader2,
  Plus,
  Check,
  Lightbulb,
  X,
  ChevronDown,
} from "lucide-react";

const timeframeOptions = [
  { label: "3 Months", value: 3 },
  { label: "6 Months", value: 6 },
];

const hoursOptions = [4, 6, 8, 10, 12, 15];
const skillFocusBundles = [
  {
    title: "Product Engineering",
    description: "Shipping production-ready apps end to end",
    skills: ["System Design", "API Strategy", "CI/CD", "Code Reviews"],
  },
  {
    title: "Cloud & DevOps",
    description: "Owning infrastructure and reliability",
    skills: ["AWS", "Docker", "Kubernetes", "Monitoring"],
  },
  {
    title: "AI Upskilling",
    description: "Working alongside ML engineers",
    skills: ["Python", "LLM Ops", "Vector Databases", "Prompt Design"],
  },
];
const HISTORY_LIMIT = 5;
const apiBase = import.meta.env.VITE_APP_API;

const normalizeStoredRoadmaps = (stored) => {
  if (!stored) return [];
  if (Array.isArray(stored)) return stored;
  return [stored];
};

function CareerRoadmap() {
  const { auth, setAuth } = useAuth();
  const detectedSkills = useMemo(() => {
    const info = auth?.user?.cv_key_info;
    const collected = [];
    if (!info) return collected;
    const pushSkill = (skill) => {
      if (!skill) return;
      const clean = skill
        .replace(/[_-]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      if (clean) collected.push(clean);
    };
    const harvest = (bucket) => {
      if (!bucket) return;
      if (Array.isArray(bucket)) bucket.forEach(pushSkill);
      else if (typeof bucket === "string") pushSkill(bucket);
      else if (typeof bucket === "object") Object.values(bucket).forEach(harvest);
    };
    harvest(info.skills);
    harvest(info.skills_flat);
    return Array.from(new Set(collected)).slice(0, 30);
  }, [auth?.user?.cv_key_info]);

  const initialRoadmaps = useMemo(
    () => normalizeStoredRoadmaps(auth?.user?.career_roadmap),
    [auth?.user?.career_roadmap]
  );

  const getPlanId = (plan) =>
    plan?.roadmap_id ??
    plan?.saved_at ??
    plan?.generated_at ??
    `${plan?.target_role || "plan"}-${plan?.timeframe_months || "na"}-${plan?.weekly_time_commitment || "na"}`;

  const [targetRole, setTargetRole] = useState(auth?.user?.job_title || "Frontend Developer");
  const [timeframe, setTimeframe] = useState(3);
  const [hours, setHours] = useState(8);
  const [selectedSkills, setSelectedSkills] = useState(() => detectedSkills.slice(0, 6));
  const [customSkill, setCustomSkill] = useState("");
  const [roadmaps, setRoadmaps] = useState(initialRoadmaps);
  const [activeRoadmap, setActiveRoadmap] = useState(initialRoadmaps[0] || null);
  const [expandedPlanId, setExpandedPlanId] = useState(
    initialRoadmaps[0] ? getPlanId(initialRoadmaps[0]) : null
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedSkills.length === 0 && detectedSkills.length > 0) {
      setSelectedSkills(detectedSkills.slice(0, 6));
    }
  }, [detectedSkills]);

  useEffect(() => {
    if (!auth?.user) return;
    const loadRoadmaps = async () => {
      try {
        const res = await fetch(`${apiBase}/api/jobseeker/roadmap`, {
          credentials: "include",
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            setRoadmaps(data);
            setActiveRoadmap(data[0] || null);
            setExpandedPlanId(data[0] ? getPlanId(data[0]) : null);
          }
        }
      } catch (error) {
        console.error("Failed to fetch roadmaps", error);
      }
    };

    loadRoadmaps();
  }, [auth?.user]);

  const toggleSkill = (skill) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((item) => item !== skill) : [...prev, skill]
    );
  };

  const addCustomSkill = () => {
    const trimmed = customSkill.trim();
    if (!trimmed) return;
    if (selectedSkills.includes(trimmed)) {
      message.info("Skill already added");
      return;
    }
    setSelectedSkills((prev) => [...prev, trimmed]);
    setCustomSkill("");
  };

  const addSkillPack = (skills) => {
    setSelectedSkills((prev) => {
      const merged = new Set(prev);
      skills.forEach((skill) => {
        if (skill) merged.add(skill);
      });
      return Array.from(merged);
    });
  };

  const removeSelectedSkill = (skill) => {
    setSelectedSkills((prev) => prev.filter((item) => item !== skill));
  };

  const togglePlanDropdown = (plan) => {
    if (!plan) return;
    const planId = getPlanId(plan);
    setActiveRoadmap(plan);
    setExpandedPlanId((prev) => (prev === planId ? null : planId));
  };

  const handleGenerate = async () => {
    const role = targetRole.trim();
    if (role.length < 2) {
      message.error("Please specify a target role (at least 2 characters)");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${apiBase}/api/jobseeker/roadmap`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          target_role: role,
          timeframe_months: timeframe,
          available_hours_per_week: hours,
          skills: selectedSkills,
        }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({ detail: "Unable to generate roadmap" }));
        throw new Error(err.detail || "Unable to generate roadmap");
      }

      const data = await response.json();
      const updated = [data, ...roadmaps].slice(0, HISTORY_LIMIT);
      setRoadmaps(updated);
      setActiveRoadmap(data);
      setExpandedPlanId(getPlanId(data));
      if (auth?.user) {
        setAuth((prev) => ({
          ...prev,
          user: {
            ...prev.user,
            career_roadmap: updated,
          },
        }));
      }
      message.success("Career roadmap saved!");
    } catch (error) {
      console.error(error);
      message.error(error.message || "Failed to generate roadmap");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (planOverride) => {
    const targetPlan = planOverride || activeRoadmap;
    if (!targetPlan) {
      message.info("Select a roadmap to copy");
      return;
    }
    const text = targetPlan.shareable_text || JSON.stringify(targetPlan, null, 2);
    try {
      await navigator.clipboard.writeText(text);
      message.success("Roadmap copied to clipboard");
    } catch (error) {
      message.error("Unable to copy roadmap");
    }
  };

  const handleDownload = (planOverride) => {
    const targetPlan = planOverride || activeRoadmap;
    if (!targetPlan) {
      message.info("Select a roadmap to download");
      return;
    }
    const text = targetPlan.shareable_text || JSON.stringify(targetPlan, null, 2);
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${(targetPlan.target_role || "career-roadmap").replace(/\s+/g, "-").toLowerCase()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const renderPhase = (phase, index, totalPhases) => {
    const isLast = index === totalPhases - 1;
    return (
      <div key={`${phase.name}-${index}`} className="flex gap-4">
        <div className="flex flex-col items-center">
          <div className="w-11 h-11 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold shadow">
            {index + 1}
          </div>
          {!isLast && <div className="flex-1 w-px bg-slate-200 mt-2 rounded-full"></div>}
        </div>
        <div className="flex-1">
          <div className="relative bg-white rounded-2xl border border-slate-100 p-6 shadow-sm hover:shadow-lg transition">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-400">Phase {index + 1}</p>
                <h3 className="text-lg font-semibold text-slate-900">{phase.name}</h3>
              </div>
              <div className="px-3 py-1 rounded-full bg-slate-50 text-xs font-semibold text-slate-600 border border-slate-100">
                {phase.duration || phase.timeline || "Timeline TBD"}
              </div>
            </div>
            {phase.focus && <p className="text-sm text-slate-600 mb-4">{phase.focus}</p>}
            {phase.topics?.length > 0 && (
              <div className="mb-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Key Topics</p>
                <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
                  {phase.topics.map((topic) => (
                    <li key={topic}>{topic}</li>
                  ))}
                </ul>
              </div>
            )}
            {phase.projects?.length > 0 && (
              <div className="mb-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Projects</p>
                <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
                  {phase.projects.map((project) => (
                    <li key={project}>{project}</li>
                  ))}
                </ul>
              </div>
            )}
            {phase.milestones?.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Milestones</p>
                <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">
                  {phase.milestones.map((milestone) => (
                    <li key={milestone}>{milestone}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-8">
          

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr,1.2fr]">
            <div className="bg-white rounded-3xl shadow-xl p-6 border border-gray-100">
              <div className="flex items-center gap-3 mb-6">
                <Target className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="text-xs uppercase tracking-wider text-blue-600">Input</p>
                  <h2 className="text-xl font-semibold text-gray-900">Customize Your Path</h2>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="text-sm font-medium text-gray-700">Target Role</label>
                  <input
                    type="text"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    maxLength={80}
                    placeholder="e.g., Frontend Developer, Data Analyst"
                    className="mt-2 w-full border border-slate-200 rounded-2xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:outline-none shadow-sm placeholder:text-slate-400"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Timeframe</label>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {timeframeOptions.map((option) => (
                        <button
                          key={option.value}
                          onClick={() => setTimeframe(option.value)}
                          className={`px-4 py-3 rounded-xl border text-sm font-medium transition ${
                            timeframe === option.value
                              ? "border-blue-600 bg-blue-50 text-blue-700 shadow-sm"
                              : "border-gray-200 text-gray-600 hover:border-blue-200"
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">Weekly Learning Time</label>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {hoursOptions.map((option) => (
                        <button
                          key={option}
                          onClick={() => setHours(option)}
                          className={`px-4 py-3 rounded-xl border text-sm font-medium transition ${
                            hours === option
                              ? "border-blue-600 bg-blue-50 text-blue-700 shadow-sm"
                              : "border-gray-200 text-gray-600 hover:border-blue-200"
                          }`}
                        >
                          {option} hrs
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    Skills to focus on
                    <span className="text-xs text-gray-400">(click to toggle)</span>
                  </label>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {detectedSkills.length === 0 && (
                      <p className="text-sm text-gray-500">
                        We couldn't detect skills from your CV. Add custom skills below.
                      </p>
                    )}
                    {detectedSkills.map((skill) => (
                      <button
                        type="button"
                        key={skill}
                        onClick={() => toggleSkill(skill)}
                        className={`px-3 py-1 rounded-full text-sm border transition ${
                          selectedSkills.includes(skill)
                            ? "border-blue-600 bg-blue-50 text-blue-700"
                            : "border-gray-200 text-gray-500 hover:border-blue-300"
                        }`}
                      >
                        {selectedSkills.includes(skill) ? (
                          <span className="inline-flex items-center gap-1">
                            <Check className="h-3 w-3" /> {skill}
                          </span>
                        ) : (
                          skill
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">Skill focus bundles</label>
                  <p className="text-xs text-gray-500 mt-1">Add curated sets to cover broader outcomes.</p>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {skillFocusBundles.map((bundle) => {
                      const bundleSelected = bundle.skills.every((skill) => selectedSkills.includes(skill));
                      return (
                        <button
                          key={bundle.title}
                          type="button"
                          onClick={() => addSkillPack(bundle.skills)}
                          className={`border rounded-2xl p-3 text-left transition flex flex-col gap-2 ${
                            bundleSelected
                              ? "border-blue-500 bg-blue-50 shadow-sm"
                              : "border-slate-200 hover:border-blue-300 hover:shadow-sm"
                          }`}
                        >
                          <div>
                            <p className="text-sm font-semibold text-slate-800">{bundle.title}</p>
                            <p className="text-xs text-slate-500">{bundle.description}</p>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {bundle.skills.map((skill) => (
                              <span
                                key={skill}
                                className={`px-2 py-0.5 rounded-full text-[11px] ${
                                  bundleSelected ? "bg-white text-blue-700 border border-blue-100" : "bg-slate-100 text-slate-600"
                                }`}
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {selectedSkills.length > 0 && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">Selected focus</label>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {selectedSkills.map((skill) => (
                        <span
                          key={`selected-${skill}`}
                          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100 text-sm"
                        >
                          {skill}
                          <button
                            type="button"
                            onClick={() => removeSelectedSkill(skill)}
                            className="text-blue-500 hover:text-blue-700"
                            aria-label={`Remove ${skill}`}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="text-sm font-medium text-gray-700">Add custom skill</label>
                  <div className="mt-2 flex gap-2">
                    <input
                      type="text"
                      value={customSkill}
                      onChange={(e) => setCustomSkill(e.target.value)}
                      placeholder="e.g., GraphQL"
                      className="flex-1 border border-slate-200 rounded-2xl px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:outline-none shadow-sm"
                    />
                    <button
                      onClick={addCustomSkill}
                      type="button"
                      className="px-4 py-3 bg-blue-600 text-white rounded-2xl font-medium hover:bg-blue-700 flex items-center gap-2 shadow-sm"
                    >
                      <Plus className="h-4 w-4" /> Add
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleGenerate}
                  disabled={loading}
                  className="w-full py-3 rounded-2xl bg-blue-600 text-white font-semibold shadow-lg hover:bg-blue-700 transition flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" /> Generating
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-5 w-5" /> Generate Roadmap
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-6">
              {roadmaps.length > 0 ? (
                <div className="bg-white rounded-3xl border border-gray-100 p-5 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <Layers className="h-5 w-5 text-blue-600" />
                    <div>
                      <p className="text-xs uppercase tracking-wider text-blue-600">History</p>
                      <h3 className="text-lg font-semibold text-gray-900">Saved Career Plans</h3>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {roadmaps.map((plan) => {
                      const planId = getPlanId(plan);
                      const isActive = activeRoadmap && getPlanId(activeRoadmap) === planId;
                      const isExpanded = expandedPlanId === planId;
                      return (
                        <div key={planId} className="border rounded-2xl overflow-hidden">
                          <button
                            onClick={() => togglePlanDropdown(plan)}
                            className={`w-full text-left px-4 py-3 transition flex items-center justify-between ${
                              isActive ? "bg-blue-50" : "bg-white"
                            } ${isExpanded ? "border-b border-blue-100" : "border-b border-slate-100"}`}
                          >
                            <div>
                              <p className="text-sm font-semibold text-gray-900">{plan.target_role}</p>
                              <p className="text-xs text-gray-500">
                                {plan.timeframe_months} months • {plan.weekly_time_commitment}
                              </p>
                            </div>
                            <div className="text-xs text-gray-400 flex items-center gap-2">
                              {plan.saved_at ? parseUtcDate(plan.saved_at).toLocaleDateString() : "New"}
                              <ChevronDown className={`h-4 w-4 transition ${isExpanded ? "rotate-180" : ""}`} />
                            </div>
                          </button>
                          {isExpanded && (
                            <div className="bg-slate-50 px-4 py-4 text-sm text-gray-600 space-y-3 border-t border-slate-100">
                              <div className="grid grid-cols-3 gap-3 text-center">
                                <div>
                                  <p className="text-xs uppercase text-slate-400">Role</p>
                                  <p className="font-semibold text-slate-800">{plan.target_role}</p>
                                </div>
                                <div>
                                  <p className="text-xs uppercase text-slate-400">Timeframe</p>
                                  <p className="font-semibold text-slate-800">{plan.timeframe_months} months</p>
                                </div>
                                <div>
                                  <p className="text-xs uppercase text-slate-400">Weekly time</p>
                                  <p className="font-semibold text-slate-800">{plan.weekly_time_commitment}</p>
                                </div>
                              </div>
                              {plan.skills_used?.length > 0 && (
                                <div>
                                  <p className="text-xs uppercase text-slate-400 mb-1">Skills</p>
                                  <div className="flex flex-wrap gap-2">
                                    {plan.skills_used.slice(0, 6).map((skill) => (
                                      <span
                                        key={`${planId}-${skill}`}
                                        className="px-2 py-0.5 bg-white rounded-full border border-slate-200 text-xs"
                                      >
                                        {skill}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}
                              <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
                                <button
                                  onClick={() => handleCopy(plan)}
                                  className="px-3 py-1.5 text-xs font-semibold text-slate-600 border border-slate-200 rounded-lg hover:border-blue-200 flex items-center gap-1"
                                >
                                  <Copy className="h-3.5 w-3.5" /> Copy
                                </button>
                                <button
                                  onClick={() => handleDownload(plan)}
                                  className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 flex items-center gap-1"
                                >
                                  <Download className="h-3.5 w-3.5" /> Download
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-3xl border border-dashed border-blue-200 p-6 text-center text-sm text-gray-500 shadow-sm">
                  No saved plans yet. Generate your first roadmap to see history here.
                </div>
              )}

              {activeRoadmap && (
                <div className="space-y-6">
                  {activeRoadmap.phases?.length > 0 && (
                    <div className="grid gap-6">
                      {activeRoadmap.phases.map((phase, index) =>
                        renderPhase(phase, index, activeRoadmap.phases.length)
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                      <div className="flex items-center gap-3 mb-3">
                        <BookOpen className="h-5 w-5 text-blue-600" />
                        <h3 className="text-lg font-semibold text-gray-900">Application Strategy</h3>
                      </div>
                      <p className="text-sm text-gray-600">{activeRoadmap.application_strategy}</p>
                    </div>
                    <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                      <div className="flex items-center gap-3 mb-3">
                        <Rocket className="h-5 w-5 text-blue-500" />
                        <h3 className="text-lg font-semibold text-gray-900">Project Ideas</h3>
                      </div>
                      {activeRoadmap.project_ideas?.length ? (
                        <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                          {activeRoadmap.project_ideas.map((idea) => (
                            <li key={idea}>{idea}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-gray-500">Projects will appear once you regenerate the plan.</p>
                      )}
                    </div>
                  </div>

                  {activeRoadmap.notes && (
                    <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
                      <div className="flex items-center gap-3 mb-3">
                        <Lightbulb className="h-5 w-5 text-blue-500" />
                        <h3 className="text-lg font-semibold text-gray-900">Mentor Notes</h3>
                      </div>
                      <p className="text-sm text-gray-600">{activeRoadmap.notes}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default CareerRoadmap;
