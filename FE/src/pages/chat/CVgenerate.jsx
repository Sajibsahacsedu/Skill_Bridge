import React, { useEffect, useRef, useState } from "react";
import Layout from "../../components/layout/Layout";
import { useAuth } from "../../context/Auth";
import { message } from "antd";
import { useReactToPrint } from "react-to-print";
import {
  Loader2,
  Download,
  RefreshCw,
  Shuffle,
  Copy,
  FileText,
  Wand2,
  Plus,
  Trash2,
} from "lucide-react";

const API_BASE = import.meta.env.VITE_APP_API;

const SectionCard = ({ title, children }) => (
  <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
    <div className="flex items-center gap-2 mb-3">
      <FileText className="h-4 w-4 text-blue-600" />
      <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
    </div>
    <div className="text-sm text-gray-600 space-y-1">{children}</div>
  </div>
);

const CVgenerate = () => {
  const { auth } = useAuth();
  const [isGenerating, setIsGenerating] = useState(false);
  const [mode, setMode] = useState("auto");
  const [error, setError] = useState(null);
  const [previewHtml, setPreviewHtml] = useState("");
  const [sections, setSections] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [activeHistoryId, setActiveHistoryId] = useState(null);
  const [correctingField, setCorrectingField] = useState(null);
  const [customForm, setCustomForm] = useState({
    full_name: auth?.user?.name || "",
    job_title: auth?.user?.job_title || "",
    summary: "",
    email: auth?.user?.email || "",
    phone: auth?.user?.contact || "",
    location: auth?.user?.company_name || "",
    website: "",
    linkedin: "",
    github: "",
    skills: "",
    specializations: "",
    interests: "",
    experience: [
      { period: "", title: "", company: "", location: "", highlights: "" },
    ],
    education: [
      { period: "", institution: "", degree: "", details: "" },
    ],
  });

  const previewIframeRef = useRef(null);
  const printContainerRef = useRef(null);
  const triggerPrint = useReactToPrint({
    content: () => printContainerRef.current,
    contentRef: printContainerRef,
    documentTitle: `${auth?.user?.name || "generated"}_CV`,
  });

  const handleDownload = () => {
    if (!previewHtml) {
      message.warning("Generate your CV before downloading");
      return;
    }
    triggerPrint();
  };

  const generateCv = async () => {
    setIsGenerating(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/api/cv/auto-generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({}),
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({ detail: "Failed to generate CV" }));
        throw new Error(err.detail || "Failed to generate CV");
      }
      const data = await response.json();
      setPreviewHtml(data.html || "");
      setSections(data.sections);
      if (data.history_entry) {
        setActiveHistoryId(data.history_entry.id);
        setHistory((prev) => {
          const filtered = prev.filter((item) => item.id !== data.history_entry.id);
          return [data.history_entry, ...filtered].slice(0, 20);
        });
      }
    } catch (err) {
      console.error(err);
      setError(err.message || "Unable to generate CV");
    } finally {
      setIsGenerating(false);
    }
  };

  const fetchHistory = async () => {
    setHistoryLoading(true);
    try {
      const response = await fetch(`${API_BASE}/api/cv/history`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to load history");
      const data = await response.json();
      setHistory(data);
    } catch (err) {
      console.error(err);
    } finally {
      setHistoryLoading(false);
    }
  };

  const loadHistoryEntry = async (entryId) => {
    try {
      const response = await fetch(`${API_BASE}/api/cv/history/${entryId}`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to load CV");
      const data = await response.json();
      setPreviewHtml(data.html || "");
      setSections(data.sections);
      setActiveHistoryId(entryId);
    } catch (err) {
      console.error(err);
      setError(err.message || "Unable to load saved CV");
    }
  };

  useEffect(() => {
    generateCv();
    fetchHistory();
  }, []);

  const handleTabChange = (value) => {
    setMode(value);
    setError(null);
  };

  const handleCustomInputChange = (field, value, index, group) => {
    if (group) {
      setCustomForm((prev) => {
        const next = { ...prev };
        next[group] = next[group].map((item, idx) =>
          idx === index ? { ...item, [field]: value } : item
        );
        return next;
      });
    } else {
      setCustomForm((prev) => ({ ...prev, [field]: value }));
    }
  };

  const addExperienceRow = () => {
    setCustomForm((prev) => ({
      ...prev,
      experience: [
        ...prev.experience,
        { period: "", title: "", company: "", location: "", highlights: "" },
      ],
    }));
  };

  const removeExperienceRow = (index) => {
    setCustomForm((prev) => ({
      ...prev,
      experience: prev.experience.filter((_, idx) => idx !== index),
    }));
  };

  const addEducationRow = () => {
    setCustomForm((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        { period: "", institution: "", degree: "", details: "" },
      ],
    }));
  };

  const removeEducationRow = (index) => {
    setCustomForm((prev) => ({
      ...prev,
      education: prev.education.filter((_, idx) => idx !== index),
    }));
  };

  const parseList = (value) =>
    value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

  const parseDetails = (value) =>
    value
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

  const handleRefreshContent = () => generateCv();
  const handleNextDesign = () => generateCv();

  const handleCopy = async () => {
    if (!previewHtml) return;
    try {
      await navigator.clipboard.writeText(previewHtml);
      message.success("CV layout copied");
    } catch (err) {
      console.error(err);
      message.error("Unable to copy CV");
    }
  };

  const renderList = (items) => {
    if (!items || items.length === 0) return <p className="text-gray-400 text-sm">Not available</p>;
    return (
      <ul className="list-disc pl-4 text-sm text-gray-600 space-y-1">
        {items.map((item, idx) => (
          <li key={`${item}-${idx}`}>{item}</li>
        ))}
      </ul>
    );
  };

  const handleAutoCorrect = async (fieldName, value) => {
    if (!value) return;
    setCorrectingField(fieldName);
    try {
      const endpoints = [
        `${API_BASE}/api/cv/correct-text`,
        `${API_BASE}/api/jobseeker/correct-text`,
      ];
      let correctedText = null;
      let lastError = null;
      for (const endpoint of endpoints) {
        try {
          const response = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ field_name: fieldName, text: value }),
          });
          if (response.status === 404) {
            // try next endpoint
            continue;
          }
          if (!response.ok) {
            const err = await response.json().catch(() => ({}));
            throw new Error(err.detail || "Correction failed");
          }
          const data = await response.json();
          correctedText = data.corrected_text;
          break;
        } catch (err) {
          lastError = err;
        }
      }

      if (!correctedText) {
        throw lastError || new Error("Correction failed");
      }

      setCustomForm((prev) => ({ ...prev, [fieldName]: correctedText }));
    } catch (err) {
      console.error(err);
      message.error("Correction failed");
    } finally {
      setCorrectingField(null);
    }
  };

  const handleCustomGenerate = async () => {
    if (!customForm.full_name) {
      message.warning("Please provide your full name");
      return;
    }

    const payload = {
      full_name: customForm.full_name,
      job_title: customForm.job_title,
      summary: customForm.summary,
      personal_details: [
        customForm.location && { label: "Location", value: customForm.location },
      ].filter(Boolean),
      contact_items: [
        customForm.email && { label: "Email", value: customForm.email, icon: "fa-solid fa-at" },
        customForm.phone && { label: "Phone", value: customForm.phone, icon: "fa-solid fa-phone" },
        customForm.website && { label: "Website", value: customForm.website },
        customForm.linkedin && { label: "LinkedIn", value: customForm.linkedin },
        customForm.github && { label: "GitHub", value: customForm.github },
      ].filter(Boolean),
      specializations: parseList(customForm.specializations),
      interests: parseList(customForm.interests),
      skills: [{ label: "Core Skills", items: parseList(customForm.skills) }],
      experience: customForm.experience
        .filter((exp) => exp.title || exp.company || exp.highlights)
        .map((exp) => ({
          period: exp.period,
          title: exp.title,
          company: exp.company,
          location: exp.location,
          highlights: parseDetails(exp.highlights),
        })),
      education: customForm.education
        .filter((edu) => edu.institution || edu.degree)
        .map((edu) => ({
          period: edu.period,
          institution: edu.institution,
          degree: edu.degree,
          details: parseDetails(edu.details),
        })),
    };

    setIsGenerating(true);
    setError(null);
    try {
      const response = await fetch(`${API_BASE}/api/cv/custom-generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.detail || "Failed to generate custom CV");
      }
      const data = await response.json();
      setPreviewHtml(data.html || "");
      setSections(data.sections);
      setActiveHistoryId(null);
      message.success("Custom CV ready!");
    } catch (err) {
      console.error(err);
      setError(err.message || "Unable to generate custom CV");
    } finally {
      setIsGenerating(false);
    }
  };

  const renderCustomForm = () => (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-sm font-medium text-gray-600">Full name</label>
          <input
            value={customForm.full_name}
            onChange={(e) => handleCustomInputChange("full_name", e.target.value)}
            onBlur={(e) => handleAutoCorrect("full_name", e.target.value)}
            className="w-full mt-1 rounded-xl border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
            placeholder="e.g. Jane Doe"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-600">Headline / Title</label>
          <input
            value={customForm.job_title}
            onChange={(e) => handleCustomInputChange("job_title", e.target.value)}
            onBlur={(e) => handleAutoCorrect("job_title", e.target.value)}
            className="w-full mt-1 rounded-xl border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
            placeholder="Product Designer, Full-stack Engineer..."
          />
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-gray-600 flex items-center gap-2">
          Summary
          {correctingField === "summary" && <Loader2 className="h-3 w-3 animate-spin text-blue-600" />}
        </label>
        <textarea
          value={customForm.summary}
          onChange={(e) => handleCustomInputChange("summary", e.target.value)}
          onBlur={(e) => handleAutoCorrect("summary", e.target.value)}
          className="w-full mt-1 rounded-xl border border-gray-300 px-4 py-3 h-32 focus:border-blue-500 focus:outline-none"
          placeholder="Tell us about your impact and goals..."
        />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          { label: "Email", field: "email" },
          { label: "Phone", field: "phone" },
          { label: "Location", field: "location" },
          { label: "Website", field: "website" },
          { label: "LinkedIn", field: "linkedin" },
          { label: "GitHub", field: "github" },
        ].map(({ label, field }) => (
          <div key={field}>
            <label className="text-sm font-medium text-gray-600">{label}</label>
            <input
              value={customForm[field]}
              onChange={(e) => handleCustomInputChange(field, e.target.value)}
              onBlur={(e) => handleAutoCorrect(field, e.target.value)}
              className="w-full mt-1 rounded-xl border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none"
            />
          </div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {[
          { label: "Skills (comma separated)", field: "skills" },
          { label: "Specializations", field: "specializations" },
          { label: "Interests (comma separated)", field: "interests" },
        ].map(({ label, field }) => (
          <div key={field}>
            <label className="text-sm font-medium text-gray-600">{label}</label>
            <textarea
              value={customForm[field]}
              onChange={(e) => handleCustomInputChange(field, e.target.value)}
              onBlur={(e) => handleAutoCorrect(field, e.target.value)}
              className="w-full mt-1 rounded-xl border border-gray-300 px-3 py-2 h-24 focus:border-blue-500 focus:outline-none"
            />
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="font-semibold text-gray-900 flex items-center gap-2">
            Experience <span className="text-sm font-normal text-gray-500">(highlights separated by line breaks)</span>
          </p>
          <button className="text-sm text-blue-600 flex items-center gap-1" onClick={addExperienceRow}>
            <Plus size={14} /> Add role
          </button>
        </div>
        {customForm.experience.map((exp, index) => (
          <div key={`exp-${index}`} className="rounded-2xl border border-gray-200 p-4 space-y-3">
            <div className="flex justify-between text-sm text-gray-500">
              <p>Role {index + 1}</p>
              {customForm.experience.length > 1 && (
                <button
                  onClick={() => removeExperienceRow(index)}
                  className="text-xs text-red-500 flex items-center gap-1"
                >
                  <Trash2 size={12} /> Remove
                </button>
              )}
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <input
                value={exp.title}
                onChange={(e) => handleCustomInputChange("title", e.target.value, index, "experience")}
                className="rounded-xl border border-gray-300 px-3 py-2"
                placeholder="Job Title"
              />
              <input
                value={exp.company}
                onChange={(e) => handleCustomInputChange("company", e.target.value, index, "experience")}
                className="rounded-xl border border-gray-300 px-3 py-2"
                placeholder="Company"
              />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <input
                value={exp.period}
                onChange={(e) => handleCustomInputChange("period", e.target.value, index, "experience")}
                className="rounded-xl border border-gray-300 px-3 py-2"
                placeholder="Period"
              />
              <input
                value={exp.location}
                onChange={(e) => handleCustomInputChange("location", e.target.value, index, "experience")}
                className="rounded-xl border border-gray-300 px-3 py-2"
                placeholder="Location"
              />
            </div>
            <textarea
              value={exp.highlights}
              onChange={(e) => handleCustomInputChange("highlights", e.target.value, index, "experience")}
              className="w-full rounded-xl border border-gray-300 px-3 py-2 h-24"
              placeholder={"Key achievements\nLead redesign initiative\nBoosted CSAT to 92%"}
            />
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="font-semibold text-gray-900">Education</p>
          <button className="text-sm text-blue-600 flex items-center gap-1" onClick={addEducationRow}>
            <Plus size={14} /> Add entry
          </button>
        </div>
        {customForm.education.map((edu, index) => (
          <div key={`edu-${index}`} className="rounded-2xl border border-gray-200 p-4 space-y-3">
            <div className="grid gap-3 md:grid-cols-2">
              <input
                value={edu.institution}
                onChange={(e) => handleCustomInputChange("institution", e.target.value, index, "education")}
                className="rounded-xl border border-gray-300 px-3 py-2"
                placeholder="Institution"
              />
              <input
                value={edu.degree}
                onChange={(e) => handleCustomInputChange("degree", e.target.value, index, "education")}
                className="rounded-xl border border-gray-300 px-3 py-2"
                placeholder="Degree"
              />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <input
                value={edu.period}
                onChange={(e) => handleCustomInputChange("period", e.target.value, index, "education")}
                className="rounded-xl border border-gray-300 px-3 py-2"
                placeholder="Period"
              />
              <textarea
                value={edu.details}
                onChange={(e) => handleCustomInputChange("details", e.target.value, index, "education")}
                className="rounded-xl border border-gray-300 px-3 py-2 h-24"
                placeholder="Honors, GPA, societies..."
              />
            </div>
            {customForm.education.length > 1 && (
              <button
                onClick={() => removeEducationRow(index)}
                className="text-xs text-red-500 flex items-center gap-1"
              >
                <Trash2 size={12} /> Remove entry
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleCustomGenerate}
          disabled={isGenerating}
          className="px-6 py-3 rounded-2xl bg-blue-600 text-white font-semibold flex items-center gap-2 disabled:opacity-60"
        >
          {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
          Generate custom CV
        </button>
      </div>
    </div>
  );

  return (
    <Layout>
      <div className="min-h-screen bg-white pt-24 pb-12 px-4 sm:px-6 lg:px-10">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="bg-blue-900 rounded-3xl text-white p-8 shadow-xl space-y-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-blue-200 mb-2">Smart Resume Builder</p>
                <h1 className="text-3xl font-semibold">Auto-generate or craft your CV</h1>
                <p className="text-blue-100 mt-2 max-w-2xl">
                  Reuse your Skill Bridge profile for instant resumes or provide custom inputs with AI polishing and live preview.
                </p>
              </div>
              <div className="flex gap-3 flex-wrap">
                <button
                  onClick={handleRefreshContent}
                  disabled={isGenerating}
                  className="px-4 py-3 bg-white/10 border border-white/30 text-white rounded-xl flex items-center gap-2 hover:bg-white/20 disabled:opacity-70"
                >
                  <RefreshCw className="h-4 w-4" /> Refresh Content
                </button>
                <button
                  onClick={handleNextDesign}
                  disabled={isGenerating}
                  className="px-4 py-3 bg-white text-blue-800 rounded-xl flex items-center gap-2 shadow-md hover:shadow-lg disabled:opacity-70"
                >
                  <Shuffle className="h-4 w-4" /> Switch layout
                </button>
              </div>
            </div>
            <div className="flex gap-3">
              {["auto", "custom"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => handleTabChange(tab)}
                  className={`px-4 py-2 rounded-2xl text-sm font-semibold ${
                    mode === tab ? "bg-white text-blue-800" : "bg-white/10 text-blue-100"
                  }`}
                >
                  {tab === "auto" ? "Auto CV" : "Custom CV"}
                </button>
              ))}
            </div>
          </div>

          {mode === "custom" && (
            <div className="bg-white rounded-3xl border border-gray-100 shadow-lg p-6">
              <div className="flex items-center gap-2 mb-6">
                <Wand2 className="h-5 w-5 text-blue-600" />
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Custom CV Assistant</h2>
                  <p className="text-sm text-gray-500">
                    Every field is auto-corrected with AI when you leave the input. Add as much detail as you need.
                  </p>
                </div>
              </div>
              {renderCustomForm()}
            </div>
          )}

          {error && (
            <div className="p-4 rounded-xl border border-red-200 bg-red-50 text-red-600 text-sm">{error}</div>
          )}

          <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
            <div className="bg-white rounded-3xl border border-gray-100 shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs uppercase tracking-wide text-gray-400">Preview</p>
                  <h2 className="text-lg font-semibold text-gray-900">Professional CV Preview</h2>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleCopy}
                    className="px-3 py-2 rounded-xl border border-gray-200 text-sm flex items-center gap-1 text-gray-600 hover:border-gray-300"
                  >
                    <Copy className="h-4 w-4" /> Copy layout
                  </button>
                  <button
                    onClick={handleDownload}
                    className="px-3 py-2 rounded-xl bg-blue-600 text-white text-sm flex items-center gap-1 hover:bg-blue-700"
                  >
                    <Download className="h-4 w-4" /> Download PDF
                  </button>
                </div>
              </div>
              <div className="border rounded-2xl overflow-hidden bg-blue-50 min-h-[600px] relative">
                {isGenerating && (
                  <div className="absolute inset-0 bg-white/70 flex items-center justify-center z-10">
                    <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
                  </div>
                )}
                {previewHtml ? (
                  <iframe
                    ref={previewIframeRef}
                    className="w-full min-h-[600px] border-0 bg-white"
                    srcDoc={previewHtml}
                    title="CV Preview"
                  />
                ) : (
                  <div className="min-h-[600px] flex items-center justify-center text-gray-500">
                    Click generate to see your resume here.
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <SectionCard title="Summary">
                <p>{sections?.summary || "A professional summary will appear here."}</p>
              </SectionCard>
              <SectionCard title="Specializations">
                {renderList(sections?.specializations)}
              </SectionCard>
              <SectionCard title="Interests">
                {renderList(sections?.interests)}
              </SectionCard>
              <SectionCard title="Skills">
                {sections?.skills?.length ? (
                  <div className="space-y-2">
                    {sections.skills.map((group, idx) => (
                      <div key={`${group.label}-${idx}`}>
                        <p className="text-xs uppercase tracking-wide text-gray-500">{group.label}</p>
                        <p className="text-sm text-gray-700">{(group.items || []).join(", ")}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 text-sm">Skills will populate automatically.</p>
                )}
              </SectionCard>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-blue-300">History</p>
                <h3 className="text-xl font-semibold text-gray-900">Saved CVs</h3>
              </div>
              <button
                onClick={fetchHistory}
                className="px-3 py-2 text-sm rounded-xl border border-blue-100 text-blue-700 hover:bg-blue-50 flex items-center gap-2"
              >
                <RefreshCw className="h-4 w-4" /> Refresh
              </button>
            </div>
            {historyLoading ? (
              <div className="flex items-center gap-2 text-gray-500 text-sm">
                <Loader2 className="h-4 w-4 animate-spin" /> Loading history...
              </div>
            ) : history.length === 0 ? (
              <p className="text-sm text-gray-500">No saved CVs yet. Generate your first resume to populate this list.</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {history.map((entry) => (
                  <button
                    key={entry.id}
                    onClick={() => loadHistoryEntry(entry.id)}
                    className={`rounded-2xl border px-4 py-3 text-left transition shadow-sm ${
                      activeHistoryId === entry.id ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-blue-200"
                    }`}
                  >
                    <p className="text-sm font-semibold text-gray-900 line-clamp-1">{entry.title || "Saved CV"}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {entry.saved_at ? new Date(entry.saved_at).toLocaleString() : "Recently saved"}
                    </p>
                    <p className="text-xs text-blue-600 mt-2">View & download</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <div
        ref={printContainerRef}
        aria-hidden="true"
        style={{ position: "absolute", top: 0, left: "-9999px", width: "210mm" }}
        dangerouslySetInnerHTML={{
          __html:
            previewHtml ||
            "<div style='font-family: sans-serif; padding: 16px;'>Generate a CV to download the PDF.</div>",
        }}
      />
    </Layout>
  );
};

export default CVgenerate;
