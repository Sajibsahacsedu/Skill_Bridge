import React from "react";
import {
  Mail,
  Phone,
  Calendar,
  MapPin,
  Briefcase,
  FileText,
  CheckCircle,
  XCircle,
  Building2,
  MessageSquare,
  AtSign,
  User as UserIcon,
} from "lucide-react";
import Layout from "../../components/layout/Layout";
import { useAuth } from "../../context/Auth";

const formatDate = (value) => {
  if (!value) return "Not provided";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "Not provided";
  return parsed.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

function Profile() {
  const { user } = useAuth();
  const cvInfo = user?.cv_key_info || {};

  const contactDetails = [
    { label: "Email", value: user?.email, icon: Mail },
    { label: "Contact", value: user?.contact, icon: Phone },
    { label: "Joined", value: formatDate(user?.created_at), icon: Calendar },
  ];

  const professionalDetails = [
    { label: "Current Role", value: user?.job_title, icon: Briefcase },
    { label: "Company", value: user?.company_name, icon: Building2 },
    { label: "Message", value: user?.message, icon: MessageSquare },
    {
      label: "Username",
      value: user?.username ? `@${user.username}` : null,
      icon: AtSign,
    },
  ];

  const basicInfo = [
    { label: "Full Name", value: cvInfo?.name || user?.name, icon: UserIcon },
    { label: "Email", value: cvInfo?.email || user?.email, icon: Mail },
    { label: "Phone", value: cvInfo?.phone || user?.contact, icon: Phone },
    { label: "Location", value: cvInfo?.location || "", icon: MapPin },
  ].filter((item) => item.value);

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Profile Header */}
          <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden relative">
            <div className="h-36 bg-gradient-to-r from-sky-100 via-sky-200 to-blue-200" />
            <div className="px-8 pb-10 -mt-16 flex flex-col md:flex-row md:items-end gap-8">
              <div className="flex flex-col items-center md:items-start">
                <div className="h-32 w-32 rounded-full border-4 border-white shadow-lg overflow-hidden bg-slate-100">
                  <img
                    src={
                      user?.avatar ||
                      "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?auto=format&fit=crop&w=300&q=80"
                    }
                    alt={user?.name || "Profile avatar"}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="mt-4 text-center md:text-left">
                  <h1 className="text-3xl font-semibold text-slate-900">
                    {user?.name || "User Name"}
                  </h1>
                  <div className="inline-flex items-center px-3 py-1 mt-2 text-sm font-medium rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                    {user?.role?.name || "JOB_SEEKER"}
                  </div>
                  {user?.username && (
                    <p className="text-slate-500 mt-1">@{user.username}</p>
                  )}
                </div>
              </div>
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-4">
                {contactDetails.map(({ label, value, icon: Icon }) => (
                  <div
                    key={label}
                    className="bg-slate-50 border border-slate-100 rounded-2xl p-4 shadow-sm flex items-start space-x-3"
                  >
                    <div className="h-10 w-10 rounded-xl bg-white flex items-center justify-center shadow">
                      <Icon className="h-5 w-5 text-slate-500" />
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-wider text-slate-400">
                        {label}
                      </p>
                      <p className="text-sm font-semibold text-slate-900">
                        {value || "Not provided"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Info Sections */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-md p-6">
              <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2 mb-4">
                <Briefcase className="h-5 w-5 text-blue-500" />
                Professional Details
              </h2>
              <div className="space-y-4">
                {professionalDetails.map(
                  ({ label, value, icon: Icon }) =>
                    (value || label === "Username") && (
                      <div
                        key={label}
                        className="flex items-start gap-3 text-sm text-slate-700"
                      >
                        <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-500">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs uppercase tracking-wider text-slate-400">
                            {label}
                          </p>
                          <p className="mt-1 font-medium">
                            {value || "Not provided"}
                          </p>
                        </div>
                      </div>
                    )
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 shadow-md p-6">
              <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2 mb-4">
                <FileText className="h-5 w-5 text-blue-500" />
                CV Status
              </h2>
              <div className="flex items-center gap-4 mb-4">
                <div
                  className={`p-3 rounded-2xl border ${
                    user?.has_cv
                      ? "bg-emerald-50 border-emerald-200 text-emerald-600"
                      : "bg-rose-50 border-rose-200 text-rose-500"
                  }`}
                >
                  {user?.has_cv ? (
                    <CheckCircle className="h-6 w-6" />
                  ) : (
                    <XCircle className="h-6 w-6" />
                  )}
                </div>
                <div>
                  <p className="text-base font-semibold text-slate-900">
                    {user?.has_cv ? "CV Uploaded" : "No CV Uploaded"}
                  </p>
                  <p className="text-sm text-slate-500">
                    {user?.has_cv
                      ? "Your CV is ready for employers to review."
                      : "Upload your CV to stand out to employers."}
                  </p>
                </div>
              </div>
              {user?.has_cv && (
                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm text-slate-600">
                  <p className="text-xs uppercase tracking-widest text-slate-400">
                    Last updated
                  </p>
                  <p className="text-slate-900 font-medium mt-1">
                    {formatDate(user?.updated_at || user?.created_at)}
                  </p>
                </div>
              )}
            </div>
          </div>

          {user?.has_cv && user?.cv_key_info && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-slate-100 shadow-md p-6">
                <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2 mb-4">
                  <UserIcon className="h-5 w-5 text-blue-500" />
                  CV Basic Information
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {basicInfo.map(({ label, value, icon: Icon }) => (
                    <div
                      key={label}
                      className="rounded-2xl border border-slate-100 bg-slate-50 p-4"
                    >
                      <div className="flex items-center gap-2 text-slate-500 mb-2 text-sm font-medium">
                        <Icon className="h-4 w-4" />
                        {label}
                      </div>
                      <p className="text-slate-900 font-semibold text-sm">
                        {value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-slate-100 shadow-md p-6">
                <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2 mb-4">
                  <FileText className="h-5 w-5 text-blue-500" />
                  Professional Summary
                </h2>
                {cvInfo?.summary ? (
                  <p className="text-slate-600 leading-relaxed">
                    {cvInfo.summary}
                  </p>
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
                    No summary extracted yet. Upload a CV to populate this
                    section.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default Profile;
