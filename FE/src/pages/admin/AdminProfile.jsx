import React, { useState, useEffect } from "react";
import Layout from "../../components/layout/Layout";
import {
  Mail,
  Phone,
  Calendar,
  Briefcase,
  Book,
  Users,
  Award,
  User,
  Clock,
  FileText,
  Code,
  GraduationCap,
  Bookmark,
  Star,
  ExternalLink,
  Building,
  MessageSquare,
  AtSign,
  Hash,
  CheckCircle,
  XCircle,
  MapPin,
} from "lucide-react";
import { useAuth } from "../../context/Auth";
import { parseUtcDate } from "../../lib/utils";

const EmptyState = ({ text }) => (
  <p className="text-sm text-gray-500 bg-gray-50 rounded-lg p-4 border border-dashed border-gray-200">
    {text}
  </p>
);

function AdminProfile() {
  const { auth } = useAuth();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (auth && auth.user) {
      setLoading(false);
    }
  }, [auth]);

  // Format date to a more readable format
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = parseUtcDate(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Get initials from name
  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
  };

  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center bg-white">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-black"></div>
        </div>
      </Layout>
    );
  }

  const user = auth.user;
  const cvInfo = user?.cv_key_info || {};
  const basicInfo = cvInfo?.basic_info || {};
  const formatLabel = (label = "") =>
    label
      .toString()
      .replace(/_/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/\b\w/g, (char) => char.toUpperCase()) || "General";

  const toArray = (value) => {
    if (!value) return [];
    if (Array.isArray(value)) {
      return value
        .map((item) => (typeof item === "string" ? item.trim() : item))
        .filter(Boolean);
    }
    return [value].filter(Boolean);
  };

  const skillGroups = (() => {
    const skills = cvInfo?.skills;
    if (Array.isArray(skills)) {
      return skills.length ? [{ label: "Skills", values: skills }] : [];
    }
    if (skills && typeof skills === "object") {
      return Object.entries(skills)
        .map(([key, values]) => ({ label: formatLabel(key), values: toArray(values) }))
        .filter((group) => group.values.length > 0);
    }
    if (Array.isArray(cvInfo?.skills_flat)) {
      return cvInfo.skills_flat.length
        ? [{ label: "Skills", values: cvInfo.skills_flat }]
        : [];
    }
    return [];
  })();

  const normalizedExperience = Array.isArray(cvInfo?.experience)
    ? cvInfo.experience
        .map((exp) => {
          if (!exp) return null;
          if (typeof exp === "string") {
            return {
              role: exp.slice(0, 80),
              company: null,
              period: null,
              location: null,
              achievements: [exp],
            };
          }
          return {
            role: exp.role || exp.title,
            company: exp.company,
            period: exp.period || exp.duration,
            location: exp.location,
            achievements: toArray(exp.achievements || exp.details),
          };
        })
        .filter(Boolean)
    : [];

  const normalizedEducation = Array.isArray(cvInfo?.education)
    ? cvInfo.education
        .map((edu) => {
          if (!edu) return null;
          if (typeof edu === "string") {
            return {
              institution: edu,
              degree: null,
              period: null,
              details: null,
            };
          }
          return {
            institution: edu.institution || edu.school,
            degree: edu.degree,
            period: edu.period || edu.duration,
            details: edu.details,
          };
        })
        .filter(Boolean)
    : [];

  const normalizedProjects = Array.isArray(cvInfo?.projects)
    ? cvInfo.projects
        .map((project) => {
          if (!project) return null;
          if (typeof project === "string") {
            return {
              name: project.slice(0, 60),
              description: project,
              technologies: [],
              impact: null,
            };
          }
          return {
            name: project.name,
            description: project.description,
            technologies: toArray(project.technologies),
            impact: project.impact,
          };
        })
        .filter(Boolean)
    : [];

  const normalizedCertifications = Array.isArray(cvInfo?.certifications)
    ? cvInfo.certifications
        .map((cert) => {
          if (!cert) return null;
          if (typeof cert === "string") {
            return {
              name: cert,
              issuer: null,
              year: null,
            };
          }
          return {
            name: cert.name,
            issuer: cert.issuer,
            year: cert.year,
          };
        })
        .filter(Boolean)
    : [];

  const infoItems = [
    {
      label: "Full Name",
      value: basicInfo?.full_name || cvInfo?.name || user?.name,
      icon: User,
    },
    {
      label: "Email",
      value: basicInfo?.email || cvInfo?.email || user?.email,
      icon: Mail,
    },
    {
      label: "Phone",
      value: basicInfo?.phone || cvInfo?.phone || user?.contact,
      icon: Phone,
    },
    {
      label: "Location",
      value: basicInfo?.location || "Not provided",
      icon: MapPin,
    },
    {
      label: "Headline",
      value: basicInfo?.headline || cvInfo?.headline || user?.job_title || "Not provided",
      icon: Bookmark,
    },
  ].filter((item, index) => index < 4 || item.value);

  return (
    <Layout>
      <div className="min-h-screen bg-white py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Profile Header Card */}
          <div className="bg-white rounded-2xl shadow-md overflow-hidden border border-gray-200">
            {/* Profile Info */}
            <div className="relative px-6 pb-8 pt-10 flex flex-col items-center">
              {/* Avatar */}
              <div className="h-32 w-32 rounded-full border-4 border-black bg-gray-100 flex items-center justify-center shadow-md mt-10 mb-6 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1633332755192-727a05c4013d?fm=jpg&q=60&w=3000&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8cG9ydHJhaXQlMjBtYW58ZW58MHx8MHx8fDA%3D"
                  alt="Profile"
                  className="object-cover h-full w-full"
                />
              </div>

              {/* Name and Role */}
              <div className="text-center">
                <h1 className="text-3xl font-bold text-black">
                  {user?.name || "User Name"}
                </h1>
                <div className="mt-2 inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-black border border-gray-300">
                  {user?.role?.name || "JOB_SEEKER"}
                </div>
                <p className="text-gray-500 mt-1 text-base">
                  {user?.username ? `@${user?.username}` : "@user"}
                </p>
              </div>

              {/* Contact Info */}
              <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
                <div className="flex items-center bg-gray-50 rounded-xl p-4 border border-gray-200 w-full">
                  <Mail className="h-6 w-6 text-gray-400 mr-3" />
                  <div>
                    <p className="text-xs text-gray-400 uppercase tracking-wider">
                      Email
                    </p>
                    <p className="font-medium text-black">
                      {user?.email || "N/A"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center bg-gray-50 rounded-xl p-4 border border-gray-200 w-full">
                  <Phone className="h-6 w-6 text-gray-400 mr-3" />
                  <div>
                    <p className="text-xs text-gray-400 uppercase tracking-wider">
                      Contact
                    </p>
                    <p className="font-medium text-black">
                      {user?.contact || "N/A"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center bg-gray-50 rounded-xl p-4 border border-gray-200 w-full">
                  <Calendar className="h-6 w-6 text-gray-400 mr-3" />
                  <div>
                    <p className="text-xs text-gray-400 uppercase tracking-wider">
                      Joined
                    </p>
                    <p className="font-medium text-black">
                      {formatDate(user?.created_at)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Info Cards */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Company & Job Info */}
            <div className="bg-white rounded-xl shadow border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-black mb-4 flex items-center">
                <Briefcase className="h-5 w-5 mr-2 text-gray-500" />
                Professional Details
              </h2>
              <div className="space-y-3">
                <div className="flex items-center text-black">
                  <Building className="h-5 w-5 text-gray-400 mr-2" />
                  <span className="text-sm">
                    {user?.company_name || "Not specified"}
                  </span>
                </div>
                <div className="flex items-center text-black">
                  <Briefcase className="h-5 w-5 text-gray-400 mr-2" />
                  <span className="text-sm">
                    {user?.job_title || "Not specified"}
                  </span>
                </div>
                <div className="flex items-center text-black">
                  <MessageSquare className="h-5 w-5 text-gray-400 mr-2" />
                  <span className="text-sm">
                    {user?.message || "No message"}
                  </span>
                </div>
                <div className="flex items-center text-black">
                  <AtSign className="h-5 w-5 text-gray-400 mr-2" />
                  <span className="text-sm">{user?.username || "Not set"}</span>
                </div>
              </div>
            </div>
            {/* CV Status Card */}
            <div className="bg-white rounded-xl shadow border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-black mb-4 flex items-center">
                <FileText className="h-5 w-5 mr-2 text-gray-500" />
                CV Status
              </h2>
              <div className="flex items-center mb-4">
                <div
                  className={`p-2 rounded-full border ${
                    user?.has_cv
                      ? "bg-green-50 border-green-200"
                      : "bg-red-50 border-red-200"
                  } mr-3`}
                >
                  {user?.has_cv ? (
                    <CheckCircle className="h-6 w-6 text-green-500" />
                  ) : (
                    <XCircle className="h-6 w-6 text-red-500" />
                  )}
                </div>
                <div>
                  <p className="text-base font-semibold text-black">
                    {user?.has_cv ? "CV Uploaded" : "No CV Uploaded"}
                  </p>
                  <p className="text-gray-500 text-sm">
                    {user?.has_cv
                      ? "Your CV is available for employers to view"
                      : "Upload your CV to increase your chances of getting hired"}
                  </p>
                </div>
              </div>
              {user?.has_cv && (
                <div className="mt-2 p-3 bg-gray-50 rounded border border-gray-200">
                  <p className="text-gray-500 text-xs mb-1">
                    Your CV was uploaded on:
                  </p>
                  <p className="text-black font-medium text-sm">
                    {formatDate(user?.created_at)}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* CV Information */}
          {user?.has_cv && user?.cv_key_info && (
            <div className="mt-8 space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="bg-white rounded-xl shadow border border-gray-200 p-6">
                  <h2 className="text-xl font-bold text-black mb-4 flex items-center">
                    <User className="h-5 w-5 mr-2 text-gray-500" />
                    CV Basic Information
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {infoItems.map(({ label, value, icon: Icon }) => (
                      <div
                        key={label}
                        className="flex items-center bg-gray-50 rounded-xl p-4 border border-gray-200"
                      >
                        <Icon className="h-5 w-5 shrink-0 text-gray-400 mr-3" />
                        <div className="min-w-0 break-words">
                          <p className="text-xs text-gray-400 uppercase tracking-wider">
                            {label}
                          </p>
                          <p className="font-medium text-black">
                            {value || "N/A"}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-white rounded-xl shadow border border-gray-200 p-6">
                  <h2 className="text-xl font-bold text-black mb-4 flex items-center">
                    <FileText className="h-5 w-5 mr-2 text-gray-500" />
                    Professional Summary
                  </h2>
                  {cvInfo?.summary ? (
                    <p className="text-gray-700 leading-relaxed">
                      {cvInfo.summary}
                    </p>
                  ) : (
                    <EmptyState text="No summary extracted yet." />
                  )}
                  <div className="mt-4 text-sm text-gray-500 space-y-1">
                    {basicInfo?.headline && (
                      <p>
                        <strong className="text-gray-700">Headline: </strong>
                        {basicInfo.headline}
                      </p>
                    )}
                    {basicInfo?.location && (
                      <p>
                        <strong className="text-gray-700">Location: </strong>
                        {basicInfo.location}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {skillGroups.length > 0 && (
                <div className="bg-white rounded-xl shadow border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-black flex items-center">
                      <Code className="h-5 w-5 mr-2 text-gray-500" />
                      Skills Snapshot
                    </h2>
                    <span className="text-xs uppercase tracking-wide text-gray-400">
                      Read from your CV
                    </span>
                  </div>
                  <div className="space-y-4">
                    {skillGroups.map((group) => (
                      <div key={group.label}>
                        <p className="text-sm font-semibold text-gray-600 mb-2">
                          {group.label}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {group.values.map((skill) => (
                            <span
                              key={skill}
                              className="px-3 py-1 bg-gray-100 text-black rounded-full text-sm border border-gray-200 flex items-center"
                            >
                              <Star className="h-4 w-4 mr-1 text-yellow-500" />
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="bg-white rounded-xl shadow border border-gray-200 p-6">
                  <h2 className="text-xl font-bold text-black mb-4 flex items-center">
                    <Briefcase className="h-5 w-5 mr-2 text-gray-500" />
                    Experience
                  </h2>
                  {normalizedExperience.length ? (
                    <div className="space-y-4">
                      {normalizedExperience.map((exp, index) => (
                        <div key={`${exp.role}-${index}`} className="bg-gray-50 p-4 rounded border border-gray-200">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              <p className="text-base font-semibold text-black">
                                {exp.role || "Role not specified"}
                              </p>
                              <p className="text-sm text-gray-500">
                                {exp.company || "Company not specified"}
                              </p>
                            </div>
                            {(exp.period || exp.location) && (
                              <p className="text-sm text-gray-500 mt-2 sm:mt-0">
                                {[exp.period, exp.location].filter(Boolean).join(" • ")}
                              </p>
                            )}
                          </div>
                          {exp.achievements?.length > 0 && (
                            <ul className="mt-3 list-disc list-inside text-sm text-gray-600 space-y-1">
                              {exp.achievements.map((item, idx) => (
                                <li key={`${item}-${idx}`}>{item}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <EmptyState text="No structured experience found yet." />
                  )}
                </div>

                <div className="bg-white rounded-xl shadow border border-gray-200 p-6">
                  <h2 className="text-xl font-bold text-black mb-4 flex items-center">
                    <Book className="h-5 w-5 mr-2 text-gray-500" />
                    Projects
                  </h2>
                  {normalizedProjects.length ? (
                    <div className="space-y-4">
                      {normalizedProjects.map((project, index) => (
                        <div key={`${project.name}-${index}`} className="bg-gray-50 p-4 rounded border border-gray-200">
                          <p className="text-base font-semibold text-black">
                            {project.name || "Project"}
                          </p>
                          {project.description && (
                            <p className="text-sm text-gray-600 mt-1">{project.description}</p>
                          )}
                          {(project.technologies.length > 0 || project.impact) && (
                            <div className="mt-3 text-sm text-gray-500 space-y-1">
                              {project.technologies.length > 0 && (
                                <p>
                                  <strong className="text-gray-700">Stack: </strong>
                                  {project.technologies.join(", ")}
                                </p>
                              )}
                              {project.impact && (
                                <p>
                                  <strong className="text-gray-700">Impact: </strong>
                                  {project.impact}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <EmptyState text="No projects detected from the CV." />
                  )}
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="bg-white rounded-xl shadow border border-gray-200 p-6">
                  <h2 className="text-xl font-bold text-black mb-4 flex items-center">
                    <GraduationCap className="h-5 w-5 mr-2 text-gray-500" />
                    Education
                  </h2>
                  {normalizedEducation.length ? (
                    <div className="space-y-4">
                      {normalizedEducation.map((edu, index) => (
                        <div key={`${edu.institution}-${index}`} className="bg-gray-50 p-4 rounded border border-gray-200">
                          <p className="text-base font-semibold text-black">
                            {edu.institution || "Institution"}
                          </p>
                          {(edu.degree || edu.period) && (
                            <p className="text-sm text-gray-500">
                              {[edu.degree, edu.period].filter(Boolean).join(" • ")}
                            </p>
                          )}
                          {edu.details && (
                            <p className="text-sm text-gray-600 mt-1">{edu.details}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <EmptyState text="No education info available." />
                  )}
                </div>

                <div className="bg-white rounded-xl shadow border border-gray-200 p-6">
                  <h2 className="text-xl font-bold text-black mb-4 flex items-center">
                    <Award className="h-5 w-5 mr-2 text-gray-500" />
                    Certifications
                  </h2>
                  {normalizedCertifications.length ? (
                    <div className="space-y-4">
                      {normalizedCertifications.map((cert, index) => (
                        <div key={`${cert.name}-${index}`} className="bg-gray-50 p-4 rounded border border-gray-200">
                          <p className="text-base font-semibold text-black">
                            {cert.name || "Certification"}
                          </p>
                          {(cert.issuer || cert.year) && (
                            <p className="text-sm text-gray-500">
                              {[cert.issuer, cert.year].filter(Boolean).join(" • ")}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <EmptyState text="No certifications found." />
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default AdminProfile;
