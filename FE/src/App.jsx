import AdminProfile from "./pages/admin/AdminProfile"
import AdminDashboard from "./pages/admin/AdminDashboard"
import MatchJob from "./pages/admin/MatchJob"
import Postjob from "./pages/admin/Postjob"
import CareerRoadmap from "./pages/admin/CareerRoadmap"
import CodingBased from "./pages/AIPages/CodingBased"
import ImageGenerate from "./pages/AIPages/ImageGenerate"
import ResumeGenerator from "./pages/AIPages/ResumeGenerator"
import VideoGenerate from "./pages/AIPages/VideoGenerate"
import Login from "./pages/authPages/Login"
import Register from "./pages/authPages/Register"
import ForgotPassword from "./pages/authPages/ForgotPassword"
import Home from "./pages/home/Home"
import { Routes, Route } from "react-router-dom"
import GenAssesment from "./pages/user/GenAssesment"
import AssessmentPage from "./pages/assesment/assesment"
import Exam2 from "./pages/assesment/exam2"
import VoiceChat from "./pages/chat/VoiceChat"
import VoiceChat2 from "./pages/chat/VoiceChat2"
import CVgenerate from "./pages/chat/CVgenerate"
  

function App() {

  return (
    <>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/adminProfile" element={<AdminProfile />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/imageGenerate" element={<ImageGenerate />} />
      <Route path="/codingBased" element={<CodingBased />} />
      <Route path="/videoGenerate" element={<VideoGenerate />} />
      <Route path="/resumeGenerator" element={<ResumeGenerator />} />

      <Route path="/postjob" element={<Postjob />} />
      <Route path="/matchJob" element={<MatchJob />} />
      <Route path="/career-roadmap" element={<CareerRoadmap />} />
      <Route path="/genAssesment" element={<GenAssesment />} />
      <Route path="/assesment" element={<AssessmentPage />} />
      <Route path="/exam2" element={<Exam2 />} />
      <Route path="/voiceChat" element={<VoiceChat />} />
      <Route path="/voiceChat2" element={<VoiceChat2 />} />
      <Route path="/cvgenerate" element={<CVgenerate />} />
     
    </Routes>
    </>
  )
}

export default App
