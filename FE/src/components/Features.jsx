import {
  CreditCard,
  TrendingUp,
  Gift,
  Shield,
  Zap,
  BarChart,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export default function Features() {
  const [isVisible, setIsVisible] = useState(false);
  const [activeIndex, setActiveIndex] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 300);

    // Add scroll animation observer
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
          }
        });
      },
      { threshold: 0.2 }
    );

    const section = document.getElementById("features");
    if (section) observer.observe(section);

    return () => {
      clearTimeout(timer);
      if (section) observer.unobserve(section);
    };
  }, []);

  const features = [
    {
      icon: <CreditCard className="h-10 w-10" />,
      title: "Your Profile",
      description:
        "See the skills, education and projects read from your CV.",
      color: "from-blue-400 to-cyan-300",
      path: "/adminProfile",
    },
    {
      icon: <TrendingUp className="h-10 w-10" />,
      title: "CV Generator",
      description:
        "Generate a professional CV from your details with AI.",
      color: "from-purple-400 to-indigo-300",
      path: "/cvgenerate",
    },
    {
      icon: <Gift className="h-10 w-10" />,
      title: "Job Matching",
      description:
        "See how well you match each job and which skills are missing.",
      color: "from-pink-400 to-rose-300",
      path: "/matchJob",
    },
    {
      icon: <Shield className="h-10 w-10" />,
      title: "Skill Assessment",
      description:
        "Take an AI-written quiz and get your score straight away.",
      color: "from-emerald-400 to-teal-300",
      path: "/genAssesment",
    },
    {
      icon: <Zap className="h-10 w-10" />,
      title: "AI Mentor",
      description:
        "Ask career questions and practise interviews by chat, with replies read aloud.",
      color: "from-amber-400 to-yellow-300",
      path: "/voiceChat2",
    },
    {
      icon: <BarChart className="h-10 w-10" />,
      title: "Career Roadmap",
      description:
        "Get a month-by-month learning plan for your target role.",
      color: "from-red-400 to-orange-300",
      path: "/career-roadmap",
    },
  ];

  return (
    <section
      id="features"
      className="py-20 bg-gray-50 overflow-hidden relative"
      style={{
        fontFamily:
          "SF Pro Display, SF Pro Icons, Helvetica Neue, Helvetica, Arial, sans-serif",
      }}
    >
      {/* Background animation elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-1/3 right-1/4 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-1/4 right-1/3 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div
        className="container px-4 md:px-6 relative z-10"
        style={{
          fontFamily:
            "SF Pro Display, SF Pro Icons, Helvetica Neue, Helvetica, Arial, sans-serif",
        }}
      >
        <h2 className="text-3xl font-bold text-center text-slate-900 mb-10">What you can do</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <Link
              key={feature.title}
              to={feature.path}
              className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition"
            >
              <div className="text-blue-500 mb-4">{feature.icon}</div>
              <h3 className="text-lg font-semibold text-slate-900">{feature.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{feature.description}</p>
            </Link>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        .perspective-1000 {
          perspective: 1000px;
        }
      `}</style>
    </section>
  );
}
