"use client";

import { useState, useEffect } from 'react';
import * as Babel from '@babel/standalone';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, AlertTriangle, XCircle, Award } from 'lucide-react';

const API_BASE = import.meta.env.VITE_APP_API;

const requirementList = [
  "Clean, reusable component structure",
  "Proper state management",
  "Responsive design",
  "Accessible (follows WCAG guidelines)",
  "Well-documented code"
];

// Exam-like React IDE with live preview
export default function ReactIDE() {
  const navigate = useNavigate();
  const [code, setCode] = useState(`// Write your React component here
function StringComponent() {
  // Your implementation here
  return (
    <div>
      {/* Your component JSX */}
    </div>
  );
}

// Render your component
render(<StringComponent />);`);

  const [output, setOutput] = useState('');
  const [error, setError] = useState(null);
  const [timeLeft, setTimeLeft] = useState(3600); // 1 hour in seconds
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [evaluation, setEvaluation] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Timer effect
  useEffect(() => {
    if (timeLeft > 0 && !isSubmitted) {
      const timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [timeLeft, isSubmitted]);

  // Format time
  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Compile and run the React code
  const compileAndRun = () => {
    try {
      setError(null);
      
      const fullCode = `
        const {useState, useEffect, useRef} = React;
        const render = (component) => {
          try {
            ReactDOM.render(component, document.getElementById('preview'));
          } catch (err) {
            console.error('Render error:', err);
          }
        };
        ${code}
      `;
      
      const transformedCode = Babel.transform(fullCode, {
        presets: ['react', 'env']
      }).code;
      
      const executeCode = new Function('React', 'ReactDOM', transformedCode);
      
      const frameHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <title>React Preview</title>
          <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
          <script src="https://cdnjs.cloudflare.com/ajax/libs/react/17.0.2/umd/react.development.js"></script>
          <script src="https://cdnjs.cloudflare.com/ajax/libs/react-dom/17.0.2/umd/react-dom.development.js"></script>
          <link href="https://cdnjs.cloudflare.com/ajax/libs/tailwindcss/2.2.19/tailwind.min.css" rel="stylesheet">
          <style>body { margin: 0; padding: 0; }</style>
        </head>
        <body>
          <div id="preview"></div>
          <script>
            window.onload = function() {
              try {
                (${executeCode.toString()})(React, ReactDOM);
              } catch (err) {
                document.getElementById('preview').innerHTML = '<div class="p-4 text-red-500">'+err.message+'</div>';
                console.error('Execution error:', err);
              }
            };
          </script>
        </body>
        </html>
      `;
      
      setOutput(frameHtml);
    } catch (err) {
      setError(err.message);
      console.error('Compilation error:', err);
    }
  };

  // Update preview when code changes (with debounce)
  useEffect(() => {
    const timer = setTimeout(() => {
      compileAndRun();
    }, 1000);
    
    return () => clearTimeout(timer);
  }, [code]);

  const handleSubmit = async () => {
    if (isSubmitted && evaluation) {
      setShowFeedback(true);
      return;
    }

    try {
      setIsSubmitting(true);
      setSubmitError('');

      const response = await fetch(`${API_BASE}/api/jobseeker/evaluate-react-exam`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
          exam_id: `react-exam-${Date.now()}`,
          code,
          requirements: requirementList
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.detail || data?.message || 'Failed to evaluate submission');
      }

      setEvaluation(data);
      setShowFeedback(true);
      setIsSubmitted(true);
    } catch (err) {
      setSubmitError(err.message || 'Unable to submit exam');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseFeedback = () => setShowFeedback(false);
  const handleKeepEditing = () => {
    setShowFeedback(false);
    setIsSubmitted(false);
  };
  const handleFinish = () => navigate('/');

  const summary = evaluation?.summary;
  const buttonLabel = isSubmitted ? 'View Feedback' : (isSubmitting ? 'Evaluating...' : 'Submit');

  return (
    <div className="relative flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow-md p-4">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">React Component Exam</h1>
          <div className="flex items-center space-x-4">
            <div className="text-lg font-semibold text-gray-700">
              Time Remaining: {formatTime(timeLeft)}
            </div>
            <button 
              className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded disabled:opacity-50"
              onClick={handleSubmit}
              disabled={isSubmitting}
            >
              {buttonLabel}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
        {/* Question Panel */}
        <div className="w-full md:w-1/4 p-4 bg-white border-r">
          <h2 className="text-xl font-bold mb-4">Task Description</h2>
          <div className="prose">
            <h3 className="font-semibold">Build a Custom React Component</h3>
            <p className="text-gray-700">Create a string component with React that demonstrates your UI development skills.</p>
            
            <h4 className="font-semibold mt-4">Requirements:</h4>
            <ul className="list-disc pl-5 text-gray-700">
              <li>Clean, reusable component structure</li>
              <li>Proper state management</li>
              <li>Responsive design</li>
              <li>Accessible (follows WCAG guidelines)</li>
              <li>Well-documented code</li>
            </ul>

            <h4 className="font-semibold mt-4">Bonus Features:</h4>
            <ul className="list-disc pl-5 text-gray-700">
              <li>Unit tests</li>
              <li>Storybook documentation</li>
              <li>Theme customization</li>
              <li>Dark mode / theme switching capability</li>
            </ul>
          </div>
        </div>

        {/* Editor Panel */}
        <div className="w-full md:w-1/2 p-4">
          <div className="mb-4 flex justify-between items-center">
            <h2 className="text-xl font-bold">Code Editor</h2>
            <div className="flex items-center gap-3">
              <button 
                className="bg-green-500 hover:bg-green-600 text-white py-1 px-3 rounded"
                onClick={compileAndRun}
                disabled={isSubmitted}
              >
                Run
              </button>
              {summary && (
                <span className="text-sm text-gray-600">
                  Last score: <span className="font-semibold text-blue-600">{summary.percentage}% ({summary.grade})</span>
                </span>
              )}
            </div>
          </div>
          
          <div className="bg-gray-800 rounded-lg shadow overflow-hidden">
            <textarea
              className="w-full h-96 p-4 font-mono text-gray-300 bg-gray-800 focus:outline-none"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              disabled={isSubmitted}
            />
          </div>
          
          {error && (
            <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              <strong>Error:</strong> {error}
            </div>
          )}
        </div>
        
        {/* Preview Panel */}
        <div className="w-full md:w-1/4 p-4">
          <h2 className="text-xl font-bold mb-4">Preview</h2>
          <div className="bg-white rounded-lg shadow h-96 overflow-hidden">
            {output ? (
              <iframe
                title="React Preview"
                className="w-full h-full border-0"
                srcDoc={output}
                sandbox="allow-scripts"
              />
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-500">Preview will appear here</p>
              </div>
            )}
          </div>
          
          {submitError && (
            <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              <strong>Error:</strong> {submitError}
            </div>
          )}
        </div>
      </div>
      {showFeedback && evaluation && (
        <FeedbackOverlay 
          evaluation={evaluation} 
          onClose={handleCloseFeedback} 
          onKeepEditing={handleKeepEditing} 
          onFinish={handleFinish} 
        />
      )}
    </div>
  );
}

function FeedbackOverlay({ evaluation, onClose, onKeepEditing, onFinish }) {
  if (!evaluation) return null;

  const summary = evaluation.summary || {};
  const percentage = summary.percentage ?? (
    summary.total_score && summary.max_possible_score
      ? Math.round((summary.total_score / summary.max_possible_score) * 100)
      : 0
  );

  const strengths = evaluation.strengths || [];
  const improvements = evaluation.improvements || [];
  const requirementCoverage = evaluation.requirement_coverage || [];
  const checks = evaluation.checks || [];

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-5xl bg-white rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-6 border-b flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 uppercase tracking-[0.3em]">Submission Feedback</p>
            <h2 className="text-2xl font-bold text-gray-900 mt-1">React Component Review</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-800 transition-colors"
            aria-label="Close feedback"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          <div className="grid gap-4 md:grid-cols-3">
            <FeedbackStat
              label="Overall Score"
              value={`${percentage}%`}
              subtext={`${summary.total_score || 0} / ${summary.max_possible_score || 100} pts`}
              icon={<Award className="h-5 w-5 text-blue-600" />}
            />
            <FeedbackStat
              label="Grade"
              value={summary.grade || '—'}
              subtext={summary.status || (summary.pass ? "Pass" : "Needs improvement")}
              icon={<CheckCircle className="h-5 w-5 text-emerald-600" />}
            />
            <FeedbackStat
              label="Status"
              value={summary.pass ? "Pass" : "In Progress"}
              subtext={summary.pass ? "Great job!" : "Review suggestions below"}
              icon={summary.pass ? <CheckCircle className="h-5 w-5 text-green-600" /> : <AlertTriangle className="h-5 w-5 text-amber-500" />}
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-green-100 bg-green-50/60 p-5">
              <h3 className="text-lg font-semibold text-green-800 flex items-center gap-2">
                <CheckCircle className="h-5 w-5" /> Strengths
              </h3>
              {strengths.length ? (
                <ul className="mt-3 space-y-2 text-sm text-green-900">
                  {strengths.map((item, idx) => (
                    <li key={idx} className="p-2 rounded-lg bg-white/70 border border-green-100">{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-green-900">No strengths detected yet. Add more detail to earn points.</p>
              )}
            </div>

            <div className="rounded-xl border border-amber-100 bg-amber-50/70 p-5">
              <h3 className="text-lg font-semibold text-amber-800 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" /> Opportunities
              </h3>
              {improvements.length ? (
                <ul className="mt-3 space-y-2 text-sm text-amber-900">
                  {improvements.map((item, idx) => (
                    <li key={idx} className="p-2 rounded-lg bg-white/70 border border-amber-100">{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-amber-900">All key areas were covered.</p>
              )}
            </div>
          </div>

          {requirementCoverage.length > 0 && (
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-5">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Requirement Coverage</h3>
              <div className="space-y-3">
                {requirementCoverage.map((item, idx) => (
                  <div
                    key={`${item.requirement}-${idx}`}
                    className="flex items-start gap-3 p-3 rounded-lg bg-white border"
                  >
                    {item.covered ? (
                      <CheckCircle className="h-5 w-5 text-emerald-600 mt-1" />
                    ) : (
                      <XCircle className="h-5 w-5 text-rose-500 mt-1" />
                    )}
                    <div>
                      <p className="font-medium text-gray-900">{item.requirement}</p>
                      <p className="text-sm text-gray-600">{item.feedback}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {checks.length > 0 && (
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Evaluation Breakdown</h3>
              <div className="grid gap-3 md:grid-cols-2">
                {checks.map((check, idx) => (
                  <div
                    key={`${check.label}-${idx}`}
                    className={`p-3 rounded-lg border ${check.passed ? 'bg-emerald-50 border-emerald-100' : 'bg-rose-50 border-rose-100'}`}
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-gray-900">{check.label}</p>
                      {check.passed ? (
                        <CheckCircle className="h-5 w-5 text-emerald-600" />
                      ) : (
                        <XCircle className="h-5 w-5 text-rose-500" />
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">Weight: {check.weight} pts</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t flex flex-col sm:flex-row gap-3 justify-end">
          <button
            onClick={onKeepEditing}
            className="w-full sm:w-auto border border-gray-300 px-5 py-2 rounded-lg text-gray-700 hover:bg-gray-50"
          >
            Keep Editing
          </button>
          <button
            onClick={onFinish}
            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg"
          >
            Return Home
          </button>
        </div>
      </div>
    </div>
  );
}

function FeedbackStat({ label, value, subtext, icon }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 flex items-center gap-4">
      <div className="p-3 rounded-full bg-blue-50 flex items-center justify-center">
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-semibold text-gray-900">{value}</p>
        <p className="text-xs text-gray-500">{subtext}</p>
      </div>
    </div>
  );
}
