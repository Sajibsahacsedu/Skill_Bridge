import AdminProfile from "./pages/admin/AdminProfile"
import AdminDashboard from "./pages/admin/AdminDashboard"
import MatchJob from "./pages/admin/MatchJob"
import Postjob from "./pages/admin/Postjob"
import CareerRoadmap from "./pages/admin/CareerRoadmap"
import Login from "./pages/authPages/Login"
import Register from "./pages/authPages/Register"
import Home from "./pages/home/Home"
import { Routes, Route, Navigate } from "react-router-dom"
import { useAuth } from "./context/Auth"
import GenAssesment from "./pages/user/GenAssesment"
import AssessmentPage from "./pages/assesment/assesment"
import Exam2 from "./pages/assesment/exam2"
import VoiceChat2 from "./pages/chat/VoiceChat2"
import CVgenerate from "./pages/chat/CVgenerate"
  

// Only for logged-in users (admin = only for the ADMIN role).
function Protected({ children, admin = false }) {
  const { auth } = useAuth();
  if (!auth?.user) return <Navigate to="/login" replace />;
  if (admin && auth.user.role?.name !== "ADMIN") return <Navigate to="/" replace />;
  return children;
}

function App() {

  return (
    <>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/adminProfile" element={<Protected><AdminProfile /></Protected>} />
      <Route path="/admin" element={<Protected admin><AdminDashboard /></Protected>} />

      <Route path="/postjob" element={<Protected admin><Postjob /></Protected>} />
      <Route path="/matchJob" element={<Protected><MatchJob /></Protected>} />
      <Route path="/career-roadmap" element={<Protected><CareerRoadmap /></Protected>} />
      <Route path="/genAssesment" element={<Protected><GenAssesment /></Protected>} />
      <Route path="/assesment" element={<Protected><AssessmentPage /></Protected>} />
      <Route path="/exam2" element={<Protected><Exam2 /></Protected>} />
      <Route path="/voiceChat2" element={<Protected><VoiceChat2 /></Protected>} />
      <Route path="/cvgenerate" element={<Protected><CVgenerate /></Protected>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </>
  )
}

export default App
