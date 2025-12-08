import React, { useEffect, useState, useRef } from "react";
import Layout from "../../components/layout/Layout";
import Features from "../../components/Features";
import Lottie from "lottie-react";
import ProgrammerAnimation from "../../assets/Programmer.json";

// Bubble component for animation
const Bubble = ({ size, delay, duration, left }) => (
  <div
    className="absolute rounded-full bg-sky-300/30 z-0"
    style={{
      width: size,
      height: size,
      bottom: -100,
      left: `${left}%`,
      animation: `float ${duration}s ease-in infinite ${delay}s`,
    }}
  />
);

function Home() {
  const [bubbles, setBubbles] = useState([]);
  const canvasRef = useRef(null);

  useEffect(() => {
    // Generate random bubbles
    const newBubbles = Array.from({ length: 15 }, (_, i) => ({
      id: i,
      size: Math.floor(Math.random() * 100) + 20,
      delay: Math.random() * 5,
      duration: Math.random() * 10 + 10,
      left: Math.random() * 100,
    }));
    setBubbles(newBubbles);

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let animationFrameId;
    let particles = [];
    let hue = 220; // Blue hue

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();

    class Particle {
      constructor(x, y) {
        this.x = x || Math.random() * canvas.width;
        this.y = y || Math.random() * canvas.height;
        this.size = Math.random() * 1.5 + 0.5;
        this.vx = (Math.random() - 0.5) * 0.2;
        this.vy = (Math.random() - 0.5) * 0.2;
        this.initialHue = hue;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.size > 0.2) this.size -= 0.01;
        if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
        if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${this.initialHue}, 80%, 60%, 0.2)`;
        ctx.fill();
      }
    }

    const createParticles = (e) => {
      const mouseX = e?.clientX;
      const mouseY = e?.clientY;

      for (let i = 0; i < 2; i++) {
        particles.push(new Particle(mouseX, mouseY));
      }
    };

    const init = () => {
      for (let i = 0; i < 40; i++) {
        particles.push(new Particle());
      }
    };

    init();
    canvas.addEventListener("mousemove", createParticles);

    const animate = () => {
      ctx.fillStyle = "rgba(234, 244, 255, 0.4)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      particles.forEach((particle, index) => {
        particle.update();
        particle.draw();

        particles.forEach((p2, j) => {
          if (index !== j) {
            const dx = particle.x - p2.x;
            const dy = particle.y - p2.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 100) {
              ctx.beginPath();
              ctx.strokeStyle = `hsla(${particle.initialHue}, 80%, 60%, ${
                (1 - distance / 100) * 0.2
              })`;
              ctx.lineWidth = 0.2;
              ctx.moveTo(particle.x, particle.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.stroke();
            }
          }
        });

        if (particle.size <= 0.2) {
          particles.splice(index, 1);
        }
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      canvas.removeEventListener("mousemove", createParticles);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <Layout>
      <section
        className="relative flex items-center justify-center min-h-screen py-20 md:py-32 overflow-hidden bg-[#e7f2ff] text-slate-900 px-6 sm:px-10 lg:px-20"
        style={{
          fontFamily:
            "SF Pro Display, SF Pro Icons, Helvetica Neue, Helvetica, Arial, sans-serif",
        }}
      >
        {/* Bubble animations */}
        {bubbles.map((bubble) => (
          <Bubble
            key={bubble.id}
            size={bubble.size}
            delay={bubble.delay}
            duration={bubble.duration}
            left={bubble.left}
          />
        ))}

        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

        <div
          className="container px-4 md:px-6 relative z-10 flex items-center justify-center min-h-[60vh]"
          style={{
            fontFamily:
              "SF Pro Display, SF Pro Icons, Helvetica Neue, Helvetica, Arial, sans-serif",
          }}
        >
          <div className="grid gap-6 lg:grid-cols-2 lg:gap-12 items-center justify-center w-full">
            <div className="flex flex-col justify-center space-y-4">
              <div className="space-y-2">
                <h1
                  className="text-3xl font-extrabold tracking-tighter sm:text-5xl xl:text-6xl/none animate-fadeIn text-slate-900"
                  style={{ transition: "text-shadow 0.3s ease" }}
                >
                  The Platform for Job Seekers & Interviewers
                </h1>
                <p className="max-w-[600px] text-slate-600 md:text-xl animate-slideUp font-medium">
                  Apply for jobs, take interviews, and get evaluated. Manage
                  your career or hiring process with smart tools for candidates,
                  interviewers, and admins.
                </p>
              </div>
            </div>
            <div className="flex justify-center lg:justify-end">
              <div className="w-[260px] h-[260px] md:w-[360px] md:h-[360px] lg:w-[420px] lg:h-[420px] bg-white rounded-[32px] shadow-[0_25px_60px_rgba(52,110,164,0.25)] flex items-center justify-center p-4 animate-float">
                <Lottie
                  animationData={ProgrammerAnimation}
                  loop
                  autoplay
                  className="w-full h-full"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Features Grid */}

        {/* Decorative Wave */}
        <div className="absolute left-0 right-0 bottom-0 z-10 pointer-events-none">
          <svg
            viewBox="0 0 1440 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-24"
          >
            <path
              fill="#fff"
              fillOpacity="1"
              d="M0,32L48,53.3C96,75,192,117,288,117.3C384,117,480,75,576,74.7C672,75,768,117,864,133.3C960,149,1056,139,1152,117.3C1248,96,1344,64,1392,48L1440,32L1440,120L1392,120C1344,120,1248,120,1152,120C1056,120,960,120,864,120C768,120,672,120,576,120C480,120,384,120,288,120C192,120,96,120,48,120L0,120Z"
            />
          </svg>
        </div>

        {/* CSS for animations */}
        <style jsx global>{`
          @keyframes fadeIn {
            from {
              opacity: 0;
            }
            to {
              opacity: 1;
            }
          }

          @keyframes slideUp {
            from {
              transform: translateY(20px);
              opacity: 0;
            }
            to {
              transform: translateY(0);
              opacity: 1;
            }
          }

          @keyframes float {
            0%,
            100% {
              transform: translateY(0);
            }
            50% {
              transform: translateY(-15px);
            }
          }

          .animate-fadeIn {
            animation: fadeIn 1s ease-out forwards;
          }

          .animate-slideUp {
            animation: fadeIn 0.8s ease-out forwards,
              slideUp 1s ease-out forwards;
            animation-delay: 0.2s;
            opacity: 0;
          }

          .animate-float {
            animation: float 6s ease-in-out infinite;
          }
        `}</style>
      </section>
      <Features />
    </Layout>
  );
}

export default Home;
