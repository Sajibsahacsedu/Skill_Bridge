import { saveGeneratedAssessment } from "../../services/assessmentService";
import React, { useEffect, useMemo, useState } from 'react';
import { message, Tooltip } from 'antd';
import { Loader, Sparkles, RefreshCw, History, Play, ClipboardList, Target } from 'lucide-react';
import Lottie from 'lottie-react';
import Layout from '../../components/layout/Layout';
import searchingAnimation from '../../assets/searching for profile.json';

const MAX_SELECTED_SKILLS = 5;
const HISTORY_STORAGE_KEY = 'assessment_generator_history';

const SkillChip = ({ label, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`px-3 py-1 text-sm rounded-full border transition-colors ${
      isActive
        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
        : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'
    }`}
  >
    {label}
  </button>
);

const StatCard = ({ icon: Icon, label, value, accent = 'text-blue-600' }) => (
  <div className="rounded-2xl border border-gray-200 bg-white/80 p-4 flex items-center gap-3 shadow">
    <div className="p-2 rounded-full bg-blue-50 text-blue-600">
      <Icon size={18} />
    </div>
    <div>
      <p className="text-xs uppercase tracking-[0.3em] text-gray-500">{label}</p>
      <p className={`text-xl font-semibold ${accent}`}>{value}</p>
    </div>
  </div>
);

const HistoryCard = ({ item, onReuse }) => (
  <div className="rounded-xl border border-gray-200 bg-white p-3 flex flex-col gap-2">
    <div className="flex justify-between text-xs text-gray-500">
      <span>{new Date(item.createdAt).toLocaleString()}</span>
      <span>{item.questions} questions</span>
    </div>
    <div className="flex flex-wrap gap-2">
      {item.skills.map((skill) => (
        <span
          key={`${item.id}-${skill}`}
          className="text-xs px-2 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100"
        >
          {skill}
        </span>
      ))}
    </div>
    <button
      onClick={() => onReuse(item.skills)}
      className="text-sm text-blue-600 font-medium flex items-center gap-1 hover:underline"
    >
      <RefreshCw size={14} /> Use these skills
    </button>
  </div>
);

// Card component (Reusable for each question)
const QuestionCard = ({ question, index }) => {
  return (
    <div className="bg-white rounded-lg shadow p-4 mb-4 border border-gray-200">
      <h3 className="font-semibold text-lg mb-2">Q{index + 1}: {question.question}</h3>
      <p className="text-sm text-gray-500 mb-2">Type: <span className="font-medium text-black">{question.type}</span></p>

      {question.type === 'mcq' && (
        <>
          <ul className="list-disc pl-5 mb-2">
            {question.options.map((opt, i) => (
              <li key={i} className={opt === question.correct_answer ? 'font-semibold text-green-700' : ''}>
                {opt}
              </li>
            ))}
          </ul>
          <p className="text-sm"><strong>Correct Answer:</strong> {question.correct_answer}</p>
          <p className="text-sm"><strong>Explanation:</strong> {question.explanation}</p>
        </>
      )}

      {question.type === 'short_answer' && (
        <>
          <p className="text-sm mb-1"><strong>Sample Answer:</strong> {question.sample_answer}</p>
          <ul className="list-disc pl-5 text-sm">
            {question.key_points.map((point, i) => (
              <li key={i}>{point}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
};

function GenAssessment() {
  const allSkills = [
    'C++', 'C', 'Java', 'Python', 'JavaScript', 'HTML', 'CSS', 'React',
    'Node', 'MongoDB', 'Django', 'Flask', 'Express', 'Laravel', 'Docker',
    'Kubernetes', 'AWS', 'GCP', 'Azure', 'Jenkins', 'Git', 'GitHub',
    'Bitbucket', 'Trello', 'Jira', 'Slack', 'Zoom', 'Teams'
  ];

  const [selectedSkills, setSelectedSkills] = useState([]);
  const [customSkill, setCustomSkill] = useState('');
  const [questionType, setQuestionType] = useState('mixed');
  const [questionCount, setQuestionCount] = useState(6);
  const [isLoading, setIsLoading] = useState(false);
  const [questionsData, setQuestionsData] = useState(null);
  const [history, setHistory] = useState([]);

  const getRandomSkills = (skillsArray, count) => {
    const shuffled = [...skillsArray].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Error loading generator history', error);
    }
  }, []);

  const saveHistory = (entry) => {
    const updated = [entry, ...history].slice(0, 5);
    setHistory(updated);
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
  };

  const toggleSkill = (skill) => {
    setQuestionsData(null);
    setSelectedSkills((prev) => {
      if (prev.includes(skill)) {
        return prev.filter((s) => s !== skill);
      }
      if (prev.length >= MAX_SELECTED_SKILLS) {
        message.warning(`You can pick up to ${MAX_SELECTED_SKILLS} skills`);
        return prev;
      }
      return [...prev, skill];
    });
  };

  const handleCustomSkillAdd = () => {
    if (!customSkill.trim()) return;
    const clean = customSkill.trim();
    if (selectedSkills.includes(clean)) {
      setCustomSkill('');
      return;
    }
    if (selectedSkills.length >= MAX_SELECTED_SKILLS) {
      message.warning(`You can pick up to ${MAX_SELECTED_SKILLS} skills`);
      return;
    }
    setSelectedSkills((prev) => [...prev, clean]);
    setCustomSkill('');
  };

  const handleUseHistory = (skills) => {
    setSelectedSkills(skills);
    setQuestionsData(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSurpriseMe = () => {
    setQuestionsData(null);
    setSelectedSkills(getRandomSkills(allSkills, 3));
  };

  const handleGenerateQuestions = async () => {
    if (!selectedSkills.length) {
      message.warning('Pick a few skills first (or use Surprise me)');
      return;
    }

    setQuestionsData(null);
    setIsLoading(true);

    try {
      const queryParams = new URLSearchParams();
      selectedSkills.forEach((skill) => queryParams.append('skills', skill));
      queryParams.append('num_questions', questionCount);
      queryParams.append('question_type', questionType);

      const response = await fetch(
        `${import.meta.env.VITE_APP_API}/api/jobseeker/generate-assessment?${queryParams.toString()}`,
        {
          credentials: "include",
        }
      );

      if (response.ok) {
        const data = await response.json();
        setQuestionsData(data);
        saveHistory({
          id: Date.now(),
          skills: selectedSkills,
          createdAt: new Date().toISOString(),
          questions: data?.questions?.length || questionCount,
        });
        message.success('Questions generated successfully!');
      } else {
        const err = await response.json().catch(() => ({}));
        message.error(err?.detail || 'Failed to fetch questions');
      }
    } catch (error) {
      console.error('Error fetching questions:', error);
      message.error('Error fetching questions');
    } finally {
      setIsLoading(false);
    }
  };

  const summaryStats = useMemo(() => {
    if (!questionsData?.questions) return null;
    const mcq = questionsData.questions.filter((q) => q.type === 'mcq').length;
    const short = questionsData.questions.filter((q) => q.type === 'short_answer').length;
    return {
      total: questionsData.questions.length,
      mcq,
      short,
    };
  }, [questionsData]);

  const redirectToAssessment = () => {
    if (!questionsData) return;
    const params = new URLSearchParams();
    saveGeneratedAssessment(questionsData);
    questionsData.skills_assessed.forEach((skill) => params.append('skills', skill));
    window.location.href = `/assesment?${params.toString()}`;
  };

  return (
    <Layout>
      <div className="max-w-5xl mx-auto p-6 my-6 space-y-8">
        <header className="space-y-3 text-center">
          <p className="text-xs uppercase tracking-[0.5em] text-blue-500">Assessment Studio</p>
          <h1 className="text-3xl font-bold text-slate-900">Craft a Skill Assessment in Seconds</h1>
          <p className="text-gray-600">
            Select the skills you want to evaluate, configure the question mix, and jump straight into the assessment
            experience that powers the rest of Skill Bridge.
          </p>
        </header>

        <section className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <div className="rounded-3xl border border-gray-200 bg-white/90 p-6 shadow-lg space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Sparkles size={18} className="text-blue-600" />
                Pick up to {MAX_SELECTED_SKILLS} skills
              </h2>
              <button
                onClick={handleSurpriseMe}
                className="text-sm text-blue-600 flex items-center gap-1 font-medium"
              >
                <RefreshCw size={14} /> Surprise me
              </button>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {allSkills.map((skill) => (
                <SkillChip
                  key={skill}
                  label={skill}
                  isActive={selectedSkills.includes(skill)}
                  onClick={() => toggleSkill(skill)}
                />
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-center">
              <input
                value={customSkill}
                onChange={(e) => setCustomSkill(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCustomSkillAdd()}
                placeholder="Add a custom skill (press Enter)"
                className="flex-1 rounded-xl border border-gray-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
              />
              <button
                onClick={handleCustomSkillAdd}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700"
              >
                Add skill
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-gray-200 p-4 bg-gray-50">
                <p className="text-sm text-gray-500 mb-2">Question count</p>
                <input
                  type="range"
                  min={4}
                  max={10}
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="w-full"
                />
                <p className="text-2xl font-semibold text-blue-600">{questionCount}</p>
              </div>
              <div className="rounded-2xl border border-gray-200 p-4 bg-gray-50">
                <p className="text-sm text-gray-500 mb-2">Question style</p>
                <div className="flex gap-2">
                  {['mixed', 'mcq', 'short_answer'].map((type) => (
                    <button
                      key={type}
                      onClick={() => setQuestionType(type)}
                      className={`flex-1 rounded-xl border px-3 py-2 text-sm capitalize ${
                        questionType === type
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-gray-700 border-gray-300'
                      }`}
                    >
                      {type.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm flex justify-between items-center">
              <div>
                <p className="font-medium text-blue-800">Ready to craft {questionCount} questions?</p>
                <p className="text-blue-600">
                  Skills selected: {selectedSkills.length ? selectedSkills.join(', ') : 'None yet'}
                </p>
              </div>
              <Tooltip title={!selectedSkills.length ? 'Choose skills first' : ''}>
                <button
                  onClick={handleGenerateQuestions}
                  disabled={isLoading || !selectedSkills.length}
                  className="px-5 py-3 rounded-2xl bg-blue-600 text-white font-semibold flex items-center gap-2 disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <Loader className="animate-spin h-5 w-5" /> Generating
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} /> Generate questions
                    </>
                  )}
                </button>
              </Tooltip>
            </div>

            {isLoading && (
              <div className="flex flex-col items-center justify-center rounded-3xl border border-blue-100 bg-white/70 p-6">
                <div className="w-48">
                  <Lottie animationData={searchingAnimation} loop autoplay />
                </div>
                <p className="text-sm font-medium text-blue-700 mt-3">Assembling the perfect questions for you…</p>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="rounded-3xl border border-gray-200 bg-white/90 p-5 shadow">
              <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <History size={16} className="text-blue-600" />
                Previous generations
              </h3>
              {history.length === 0 ? (
                <p className="text-sm text-gray-500">Once you generate questions, they will appear here.</p>
              ) : (
                <div className="space-y-3">
                  {history.map((item) => (
                    <HistoryCard key={item.id} item={item} onReuse={handleUseHistory} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {questionsData && (
          <section className="space-y-6">
            <div className="rounded-3xl border border-gray-200 bg-white/90 p-6 shadow-lg space-y-3">
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <p className="text-sm text-gray-500">Skills assessed</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {questionsData.skills_assessed.join(', ')}
                  </p>
                </div>
                <button
                  onClick={redirectToAssessment}
                  className="px-4 py-2 rounded-xl bg-green-600 text-white font-medium flex items-center gap-2"
                >
                  <Play size={16} /> Take this assessment
                </button>
              </div>

              {summaryStats && (
                <div className="grid gap-4 sm:grid-cols-3 mt-4">
                  <StatCard label="Total questions" value={summaryStats.total} icon={ClipboardList} />
                  <StatCard label="MCQ" value={summaryStats.mcq} icon={Target} />
                  <StatCard label="Short answers" value={summaryStats.short} icon={Sparkles} />
                </div>
              )}
            </div>

            <div className="space-y-4">
              {questionsData.questions.map((q, index) => (
                <QuestionCard key={index} question={q} index={index} />
              ))}
            </div>
          </section>
        )}
      </div>
    </Layout>
  );
}

export default GenAssessment;
