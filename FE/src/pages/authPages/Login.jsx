import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Layout from "../../components/layout/Layout";
import { useAuth } from "../../context/Auth";
import { message } from "antd";
import { Loader, Mail, Lock, LogIn, UserPlus, KeyRound } from "lucide-react";
import Lottie from "lottie-react";
import ProfileCardAnimation from "../../assets/Profile user card.json";

function Login() {
  const { setAuth } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      const res = await fetch(`${import.meta.env.VITE_APP_API}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      
      if (res.ok && data) {
        setAuth({
            user: data
        });
        localStorage.setItem("user", JSON.stringify(data));
        message.success("Login successful!");
        // Redirect to home page after successful login
        navigate('/');
      } else {
        message.error(data.message || "Login failed. Please check your credentials.");
      }
    } catch (error) {
      console.error("Login error:", error);
      message.error("An error occurred during login. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-16 -left-20 w-64 h-64 bg-[#e0f3ff] rounded-full blur-3xl" />
        <div className="absolute top-24 right-12 w-72 h-72 bg-[#f2f8ff] rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-[#eef6ff] rounded-full blur-[140px]" />
      </div>
      <div className="max-w-2xl w-full">
        <div className="bg-white rounded-[28px] shadow-2xl overflow-hidden relative border-2 border-[#dfe8ff]">
          {/* Header with light blue gradient and Lottie */}
          <div className="bg-gradient-to-br from-[#7ecbff] via-[#63b0ff] to-[#509bf5] px-8 pt-6 pb-4 text-white flex flex-col items-center">
            <div className="w-full max-w-[200px]">
              <Lottie
                animationData={ProfileCardAnimation}
                loop
                autoplay
                className="w-full h-48 drop-shadow-lg"
              />
            </div>
            <div className="text-center mt-4">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-white/20 backdrop-blur mb-3 shadow-lg">
                <KeyRound className="h-8 w-8 text-white drop-shadow" />
              </div>
              <h2 className="text-3xl font-bold">Welcome Back</h2>
              <p className="mt-2 text-white/80">Sign in to continue your journey</p>
            </div>
          </div>

          {/* Login Form */}
          <div className="px-8 py-10 relative">
            <div className="absolute -right-6 -top-8 w-24 h-24 bg-[#e0f3ff] rounded-full blur-2xl pointer-events-none" />
            <div className="absolute -left-8 -bottom-6 w-32 h-32 bg-[#f0f8ff] rounded-full blur-3xl pointer-events-none" />
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email Input */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-[#4b9fe1]" />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="pl-10 w-full p-3 border border-[#dfe8f5] rounded-lg focus:ring-2 focus:ring-[#65b2ff] focus:border-[#65b2ff] transition-colors"
                    placeholder="your.email@example.com"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-[#4b9fe1]" />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="pl-10 w-full p-3 border border-[#dfe8f5] rounded-lg focus:ring-2 focus:ring-[#65b2ff] focus:border-[#65b2ff] transition-colors"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    className="h-4 w-4 text-[#4b9fe1] focus:ring-[#4b9fe1] border-gray-300 rounded"
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700">
                    Remember me
                  </label>
                </div>

                <div className="text-sm">
                  <Link to="/forgot-password" className="font-medium text-[#4b9fe1] hover:text-[#3077c4]">
                    Forgot password?
                  </Link>
                </div>
              </div>

              {/* Login Button */}
              <div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-4 bg-gradient-to-r from-[#73c7ff] to-[#3c7dea] text-white rounded-xl font-medium hover:shadow-xl transition-all flex items-center justify-center"
                >
                  {isLoading ? (
                    <>
                      <Loader className="animate-spin h-5 w-5 mr-3" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      <LogIn className="h-5 w-5 mr-2" />
                      Sign in
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Register Link */}
            <div className="mt-8 text-center">
              <p className="text-sm text-gray-600">
                Don't have an account?{" "}
                <Link to="/register" className="font-medium text-[#4b9fe1] hover:text-[#3077c4] inline-flex items-center">
                  <UserPlus className="h-4 w-4 mr-1" />
                  Register now
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
      
    </div>
  );
}

export default Login;
