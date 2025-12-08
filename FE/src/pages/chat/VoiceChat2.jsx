import React, { useEffect, useRef, useState } from "react";
import { message as antdMessage } from "antd";
import {
  Mic,
  MicOff,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  RefreshCw,
  MessageSquare,
  Loader,
  Users,
  ListOrdered,
  Plus,
  Loader2,
} from "lucide-react";
import Layout from "../../components/layout/Layout";
import { useAuth } from "../../context/Auth";

const API_BASE = import.meta.env.VITE_APP_API;

const interviewTypes = [
  { id: "general", name: "General Interview", description: "Common interview questions" },
  { id: "technical", name: "Technical Interview", description: "Coding, system design & problem solving" },
  { id: "behavioral", name: "Behavioral Interview", description: "Soft skills & past experience" },
  { id: "leadership", name: "Leadership Interview", description: "Strategy & team management" },
];

const HISTORY_LIMIT = 5;

const VoiceChat2 = () => {
  const { auth } = useAuth();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [interviewType, setInterviewType] = useState("general");
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [sessionLoading, setSessionLoading] = useState(false);
  const [error, setError] = useState(null);

  const messagesEndRef = useRef(null);
  const recognition = useRef(null);

  useEffect(() => {
    if ("webkitSpeechRecognition" in window) {
      recognition.current = new window.webkitSpeechRecognition();
      recognition.current.continuous = true;
      recognition.current.interimResults = true;

      recognition.current.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map((result) => result[0])
          .map((result) => result.transcript)
          .join("");

        setInput(transcript);
      };

      recognition.current.onerror = (event) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
      };

      recognition.current.onend = () => {
        setIsListening(false);
      };
    } else {
      setError("Speech recognition is not supported in your browser.");
    }

    return () => {
      if (recognition.current) {
        recognition.current.stop();
      }
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchSessions = async (selectFirst = false) => {
    setSessionsLoading(true);
    try {
      const response = await fetch(`${API_BASE}/api/chat/sessions`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch sessions");
      const data = await response.json();
      setSessions(data);
      if (selectFirst && data.length > 0) {
        handleSelectSession(data[0].id);
      }
      if (data.length === 0) {
        setActiveSession(null);
        setMessages([]);
      }
    } catch (err) {
      console.error(err);
      setSessions([]);
    } finally {
      setSessionsLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions(true);
  }, []);

  const handleSelectSession = async (sessionId) => {
    if (!sessionId) return;
    setSessionLoading(true);
    try {
      const response = await fetch(`${API_BASE}/api/chat/sessions/${sessionId}`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to load session");
      const data = await response.json();
      setActiveSession(data);
      setMessages(data.messages || []);
      setInterviewType(data.interview_type || "general");
      setError(null);
    } catch (err) {
      console.error(err);
      antdMessage.error("Unable to load conversation");
    } finally {
      setSessionLoading(false);
    }
  };

  const toggleListening = () => {
    if (!recognition.current) return;
    if (isListening) {
      recognition.current.stop();
      setIsListening(false);
    } else {
      recognition.current.start();
      setIsListening(true);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setInput("");
    setError(null);
    setActiveSession(null);
    setIsLoading(false);
    if (isSpeaking) {
      stopSpeaking();
    }
  };

  const startNewInterview = (type) => {
    setInterviewType(type);
    clearChat();
  };

  const speakText = (text) => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(
      (voice) => voice.lang.toLowerCase().includes("en") && voice.name.toLowerCase().includes("female")
    );
    if (preferredVoice) utterance.voice = preferredVoice;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const updateSessionsList = (session) => {
    setSessions((prev) => {
      const summary = {
        id: session.id,
        title: session.title,
        interview_type: session.interview_type,
        created_at: session.created_at,
        updated_at: session.updated_at,
      };
      const filtered = prev.filter((item) => item.id !== session.id);
      return [summary, ...filtered].slice(0, HISTORY_LIMIT);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { role: "user", content: input.trim(), pending: true };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE}/api/chat/message`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          message: userMessage.content,
          session_id: activeSession?.id || null,
          interview_type: interviewType,
        }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({ detail: "Failed to send message" }));
        throw new Error(err.detail || "Failed to send message");
      }

      const data = await response.json();
      setActiveSession(data);
      setMessages(data.messages || []);
      updateSessionsList(data);

      const assistantMessage = data.messages?.[data.messages.length - 1];
      if (assistantMessage?.role === "assistant") {
        speakText(assistantMessage.content);
      }
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to get response. Please try again.");
      antdMessage.error(err.message || "Failed to get response");
    } finally {
      setIsLoading(false);
    }
  };

  const chatIsEmpty = messages.length === 0;

  return (
    <Layout>
      <div className="min-h-screen bg-slate-50 pt-28 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-8">
          

          <div>
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Select Interview Type</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {interviewTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => startNewInterview(type.id)}
                  className={`p-4 rounded-xl border transition-all ${
                    interviewType === type.id
                      ? "bg-blue-50 border-blue-300 shadow-md"
                      : "bg-white border-gray-200 hover:border-blue-200 hover:bg-blue-50"
                  }`}
                >
                  <h3
                    className={`font-medium mb-1 ${
                      interviewType === type.id ? "text-blue-700" : "text-gray-800"
                    }`}
                  >
                    {type.name}
                  </h3>
                  <p className="text-sm text-gray-500">{type.description}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
              <div className="h-[520px] overflow-y-auto p-6 bg-slate-100 relative">
                {sessionLoading && (
                  <div className="absolute inset-0 bg-white/70 flex items-center justify-center z-10">
                    <Loader2 className="h-6 w-6 text-blue-600 animate-spin" />
                  </div>
                )}
                {chatIsEmpty ? (
                  <div className="flex flex-col items-center justify-center h-full text-center">
                    <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                      <Users className="h-10 w-10 text-blue-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">
                      Start a personalized interview
                    </h3>
                    <p className="text-gray-500 max-w-sm">
                      Select an interview type above and ask a question or describe what you need help
                      with. The assistant will respond based on your own profile and CV.
                    </p>
                  </div>
                ) : (
                  <>
                    {messages.map((message, index) => (
                      <div
                        key={`${message.role}-${index}-${message.timestamp || index}`}
                        className={`mb-4 flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[80%] p-4 rounded-2xl ${
                            message.role === "user"
                              ? "bg-blue-600 text-white rounded-tr-none"
                              : "bg-white border border-gray-200 text-gray-800 rounded-tl-none shadow-sm"
                          }`}
                        >
                          <p className="whitespace-pre-wrap">{message.content}</p>
                        </div>
                      </div>
                    ))}
                    {isLoading && (
                      <div className="mb-4 flex justify-start">
                        <div className="max-w-[80%] p-4 rounded-2xl bg-white border border-gray-200 text-gray-800 rounded-tl-none shadow-sm">
                          <div className="flex items-center">
                            <Loader className="h-5 w-5 text-blue-600 animate-spin mr-2" />
                            <p>Thinking...</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}
                <div ref={messagesEndRef} />
              </div>

              {error && (
                <div className="p-3 bg-red-50 border-t border-red-200">
                  <p className="text-red-600 text-sm flex items-center">
                    <span className="mr-2">⚠️</span> {error}
                  </p>
                </div>
              )}

              <div className="p-4 border-t border-gray-200 bg-white">
                <form onSubmit={handleSubmit} className="flex items-center">
                  <button
                    type="button"
                    onClick={toggleListening}
                    className={`p-3 rounded-full mr-3 flex-shrink-0 transition-all ${
                      isListening
                        ? "bg-red-100 text-red-600 animate-pulse"
                        : "bg-blue-100 text-blue-600 hover:bg-blue-200"
                    }`}
                    title={isListening ? "Stop listening" : "Start listening"}
                  >
                    {isListening ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
                  </button>
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    className="flex-1 p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ask a question or describe a scenario..."
                  />
                  <div className="flex ml-3">
                    <button
                      type="button"
                      onClick={clearChat}
                      className="p-3 bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200 mr-2"
                      title="Start a new session"
                    >
                      <RefreshCw className="h-6 w-6" />
                    </button>
                    <button
                      type="button"
                      onClick={isSpeaking ? stopSpeaking : () => {}}
                      className={`p-3 rounded-full mr-2 ${
                        isSpeaking ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-400"
                      }`}
                      disabled={!isSpeaking}
                      title={isSpeaking ? "Stop speaking" : "Not speaking"}
                    >
                      {isSpeaking ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
                    </button>
                    <button
                      type="submit"
                      className="p-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 shadow-md hover:shadow-lg transition-all"
                      disabled={isLoading || !input.trim()}
                      title="Send message"
                    >
                      <Send className="h-6 w-6" />
                    </button>
                  </div>
                </form>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-xs uppercase tracking-wider text-blue-600">History</p>
                    <h3 className="text-lg font-semibold text-gray-900">Saved Sessions</h3>
                  </div>
                  <button
                    onClick={() => {
                      clearChat();
                      antdMessage.success("New session started");
                    }}
                    className="px-3 py-2 text-sm bg-blue-600 text-white rounded-xl hover:bg-blue-700 flex items-center gap-1"
                  >
                    <Plus className="h-4 w-4" /> New chat
                  </button>
                </div>
                {sessionsLoading ? (
                  <div className="flex items-center gap-2 text-gray-500">
                    <Loader2 className="h-4 w-4 animate-spin" /> Loading sessions...
                  </div>
                ) : sessions.length === 0 ? (
                  <p className="text-sm text-gray-500">
                    No conversations yet. Your next chat will appear here automatically.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-[400px] overflow-y-auto">
                    {sessions.map((session) => {
                      const isActive = activeSession?.id === session.id;
                      return (
                        <button
                          key={session.id}
                          onClick={() => handleSelectSession(session.id)}
                          className={`w-full text-left border rounded-2xl px-4 py-3 transition flex items-center justify-between ${
                            isActive ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-blue-200"
                          }`}
                        >
                          <div>
                            <p className="text-sm font-semibold text-gray-900 line-clamp-1">
                              {session.title}
                            </p>
                            <p className="text-xs text-gray-500">
                              {session.interview_type || "general"} •
                              {" "}
                              {session.updated_at
                                ? new Date(session.updated_at).toLocaleDateString()
                                : "recent"}
                            </p>
                          </div>
                          <MessageSquare className="h-4 w-4 text-blue-500" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
                <div className="flex items-center gap-2 mb-3">
                  <ListOrdered className="h-5 w-5 text-blue-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Tips</h3>
                </div>
                <ul className="text-sm text-gray-600 space-y-2">
                  <li>Reference specific projects or achievements to get richer feedback.</li>
                  <li>Switch interview types anytime to practice different angles.</li>
                  <li>Return to saved sessions from the list to continue the conversation.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default VoiceChat2;