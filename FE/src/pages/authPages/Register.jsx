import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { message } from "antd";
import { Loader, Mail, Lock, User, Phone, Briefcase, FileText, MessageSquare, Shield } from "lucide-react";
import { KeyRound } from "lucide-react";

const roleOptions = [
  { label: "Job Seeker", value: "2" },
  { label: "Interviewer", value: "1" },
];

const initialState = {
  name: "",
  email: "",
  password: "",
  username: "",
  contact: "",
  company_name: "",
  job_title: "",
  message: "",
  role_id: roleOptions[0].value,
};

const Register = () => {
  const navigate = useNavigate();
  const [formState, setFormState] = useState(initialState);
  const [cvFile, setCvFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file && file.type !== "application/pdf") {
      message.error("Please upload a PDF CV only.");
      e.target.value = null;
      return;
    }
    setCvFile(file || null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = new FormData();
      Object.entries(formState).forEach(([key, value]) => {
        if (value) payload.append(key, value);
      });
      if (cvFile) {
        payload.append("cv", cvFile);
      }

      const res = await fetch(`${import.meta.env.VITE_APP_API}/api/user/signup`, {
        method: "POST",
        body: payload,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Signup failed");
      }

      message.success("Account created! You can now log in.");
      setFormState(initialState);
      setCvFile(null);
      navigate("/login");
    } catch (error) {
      console.error("Signup error", error);
      message.error(error.message || "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl w-full grid md:grid-cols-2 gap-8">
        <div className="hidden md:block bg-gradient-to-br from-purple-700 to-indigo-700 rounded-3xl p-10 text-white shadow-2xl">
          <div className="flex flex-col h-full">
            <div>
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white/20 mb-6">
                <Shield className="h-10 w-10" />
              </div>
              <h2 className="text-3xl font-bold">Create your Skill Bridge account</h2>
              <p className="mt-3 text-white/80">
                Choose your role, upload your resume, and unlock personalized hiring features powered by AI.
              </p>
            </div>
            <div className="mt-auto space-y-4 text-sm text-white/80">
              <div>
                <p className="font-semibold text-white">Admin curated roles</p>
                <p>Choose between interviewer or job seeker, tailored to your journey.</p>
              </div>
              <div>
                <p className="font-semibold text-white">Attach your CV (optional)</p>
                <p>Upload a PDF to let our AI highlight your strengths.</p>
              </div>
              <div>
                <p className="font-semibold text-white">Already onboard?</p>
                <Link to="/login" className="text-white underline inline-flex items-center">
                  Jump to login
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-purple-100 mb-4">
              <KeyRound className="h-8 w-8 text-purple-600" />
            </div>
            <h2 className="text-2xl font-semibold text-gray-900">Join Skill Bridge</h2>
            <p className="text-gray-500">Fill in your details to get started.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-sm font-medium text-gray-700">Full Name</label>
              <div className="relative mt-1">
                <User className="absolute left-3 top-3 h-5 w-5 text-purple-500" />
                <input
                  type="text"
                  name="name"
                  required
                  value={formState.name}
                  onChange={handleChange}
                  className="w-full pl-10 p-3 border rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Jane Doe"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Email Address</label>
              <div className="relative mt-1">
                <Mail className="absolute left-3 top-3 h-5 w-5 text-purple-500" />
                <input
                  type="email"
                  name="email"
                  required
                  value={formState.email}
                  onChange={handleChange}
                  className="w-full pl-10 p-3 border rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="your@email.com"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Password</label>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-3 h-5 w-5 text-purple-500" />
                <input
                  type="password"
                  name="password"
                  required
                  value={formState.password}
                  onChange={handleChange}
                  className="w-full pl-10 p-3 border rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Username (optional)</label>
                <div className="relative mt-1">
                  <User className="absolute left-3 top-3 h-5 w-5 text-purple-500" />
                  <input
                    type="text"
                    name="username"
                    value={formState.username}
                    onChange={handleChange}
                    className="w-full pl-10 p-3 border rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="@handle"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Contact Number</label>
                <div className="relative mt-1">
                  <Phone className="absolute left-3 top-3 h-5 w-5 text-purple-500" />
                  <input
                    type="tel"
                    name="contact"
                    value={formState.contact}
                    onChange={handleChange}
                    className="w-full pl-10 p-3 border rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="(+880)"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Preferred Role</label>
                <select
                  name="role_id"
                  value={formState.role_id}
                  onChange={handleChange}
                  className="mt-1 w-full p-3 border rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  {roleOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Company (optional)</label>
                <div className="relative mt-1">
                  <Briefcase className="absolute left-3 top-3 h-5 w-5 text-purple-500" />
                  <input
                    type="text"
                    name="company_name"
                    value={formState.company_name}
                    onChange={handleChange}
                    className="w-full pl-10 p-3 border rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Company name"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Job Title (optional)</label>
                <div className="relative mt-1">
                  <Briefcase className="absolute left-3 top-3 h-5 w-5 text-purple-500" />
                  <input
                    type="text"
                    name="job_title"
                    value={formState.job_title}
                    onChange={handleChange}
                    className="w-full pl-10 p-3 border rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="e.g., Senior Engineer"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Message (optional)</label>
              <div className="relative mt-1">
                <MessageSquare className="absolute left-3 top-3 h-5 w-5 text-purple-500" />
                <textarea
                  name="message"
                  value={formState.message}
                  onChange={handleChange}
                  rows={3}
                  className="w-full pl-10 p-3 border rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Tell us more about your goals"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Upload CV (PDF only)</label>
              <div className="mt-1 flex items-center gap-3">
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileChange}
                  className="flex-1 text-sm text-gray-600"
                />
                {cvFile && (
                  <span className="text-xs text-gray-500">{cvFile.name}</span>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all flex items-center justify-center"
            >
              {isSubmitting ? (
                <>
                  <Loader className="h-5 w-5 animate-spin mr-2" />
                  Creating account...
                </>
              ) : (
                "Create account"
              )}
            </button>
          </form>

          <p className="mt-6 text-sm text-center text-gray-600">
            Already have an account? {" "}
            <Link to="/login" className="text-purple-600 font-medium">
              Log in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
