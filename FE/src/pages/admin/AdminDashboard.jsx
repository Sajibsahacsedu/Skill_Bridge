import React, { useEffect, useMemo, useState } from "react";
import { message } from "antd";
import Layout from "../../components/layout/Layout";
import {
  ShieldCheck,
  Crown,
  Users,
  Building2,
  PlusCircle,
  Trash2,
  Save,
  RefreshCcw,
  ScrollText,
  CheckCircle2,
  Shield,
} from "lucide-react";

const API_BASE = import.meta.env.VITE_APP_API;

const initialJobForm = {
  title: "",
  description: "",
  company_name: "",
  location: "",
  salary: "",
  skills: "",
  experience: "",
};

const AdminDashboard = () => {
  const [jobForm, setJobForm] = useState(initialJobForm);
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState(null);
  const [selectedPermissionIds, setSelectedPermissionIds] = useState([]);
  const [newRoleName, setNewRoleName] = useState("");
  const [roleEdits, setRoleEdits] = useState({});
  const [loading, setLoading] = useState({
    postingJob: false,
    syncingRoles: false,
    syncingPermissions: false,
    savingPermissions: false,
    creatingRole: false,
  });

  const permissionLookup = useMemo(() => {
    const idByName = {};
    const allPermissions = [];
    permissions.forEach((category) => {
      category.permissions.forEach((perm) => {
        idByName[perm.name] = perm.id;
        allPermissions.push(perm);
      });
    });
    return { idByName, allPermissions };
  }, [permissions]);

  const selectedRole = useMemo(
    () => roles.find((r) => r.id === selectedRoleId),
    [roles, selectedRoleId]
  );

  const fetchRoles = async () => {
    if (!API_BASE) {
      message.error("Missing API base URL (VITE_APP_API)");
      return;
    }
    setLoading((prev) => ({ ...prev, syncingRoles: true }));
    try {
      const res = await fetch(`${API_BASE}/api/rbac/listAllRoles`, {
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.detail || "Failed to load roles");
      setRoles(data);
      if (data.length && selectedRoleId === null) {
        setSelectedRoleId(data[0].id);
      }
    } catch (error) {
      console.error(error);
      message.error(error.message);
    } finally {
      setLoading((prev) => ({ ...prev, syncingRoles: false }));
    }
  };

  const fetchPermissions = async () => {
    if (!API_BASE) return;
    setLoading((prev) => ({ ...prev, syncingPermissions: true }));
    try {
      const res = await fetch(`${API_BASE}/api/rbac/listAllPermissions`, {
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.detail || "Failed to load permissions");
      setPermissions(data);
    } catch (error) {
      console.error(error);
      message.error(error.message);
    } finally {
      setLoading((prev) => ({ ...prev, syncingPermissions: false }));
    }
  };

  useEffect(() => {
    fetchRoles();
    fetchPermissions();
  }, []);

  useEffect(() => {
    if (selectedRoleId === null || !roles.length || !permissions.length) return;
    const role = roles.find((r) => r.id === selectedRoleId);
    if (!role) return;
    const mappedIds =
      role.permissions
        ?.map((permName) => permissionLookup.idByName[permName])
        .filter(Boolean) || [];
    setSelectedPermissionIds(mappedIds);
  }, [selectedRoleId, roles, permissions, permissionLookup]);

  const handleJobInput = (e) => {
    const { name, value } = e.target;
    setJobForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePostJob = async (e) => {
    e.preventDefault();
    if (!API_BASE) {
      message.error("Missing API base URL (VITE_APP_API)");
      return;
    }
    const skills = jobForm.skills
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);
    if (!skills.length) {
      message.warning("Please provide at least one skill");
      return;
    }
    setLoading((prev) => ({ ...prev, postingJob: true }));
    try {
      const res = await fetch(`${API_BASE}/api/admin/postJob`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...jobForm,
          salary: parseFloat(jobForm.salary) || 0,
          experience: parseInt(jobForm.experience || "0", 10),
          skills,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.detail || "Failed to post job");
      message.success("Job posted successfully");
      setJobForm(initialJobForm);
    } catch (error) {
      console.error(error);
      message.error(error.message);
    } finally {
      setLoading((prev) => ({ ...prev, postingJob: false }));
    }
  };

  const handleCreateRole = async (e) => {
    e.preventDefault();
    if (!newRoleName.trim()) {
      message.warning("Role name cannot be empty");
      return;
    }
    setLoading((prev) => ({ ...prev, creatingRole: true }));
    try {
      const res = await fetch(`${API_BASE}/api/rbac/createRole`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: newRoleName.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.detail || "Failed to create role");
      message.success("Role created");
      setNewRoleName("");
      fetchRoles();
    } catch (error) {
      console.error(error);
      message.error(error.message);
    } finally {
      setLoading((prev) => ({ ...prev, creatingRole: false }));
    }
  };

  const handleUpdateRole = async (roleId) => {
    const newName = roleEdits[roleId];
    if (!newName || !newName.trim()) {
      message.warning("Provide a valid role name");
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/rbac/updateRole/${roleId}`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.detail || "Failed to update role");
      message.success("Role updated");
      setRoleEdits((prev) => ({ ...prev, [roleId]: "" }));
      fetchRoles();
    } catch (error) {
      console.error(error);
      message.error(error.message);
    }
  };

  const handleDeleteRole = async (roleId) => {
    try {
      const res = await fetch(`${API_BASE}/api/rbac/deleteRole`, {
        method: "DELETE",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role_id: roleId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.detail || "Failed to delete role");
      message.success("Role deleted");
      if (selectedRoleId === roleId) {
        setSelectedRoleId(null);
        setSelectedPermissionIds([]);
      }
      fetchRoles();
    } catch (error) {
      console.error(error);
      message.error(error.message);
    }
  };

  const togglePermission = (permissionId) => {
    setSelectedPermissionIds((prev) =>
      prev.includes(permissionId)
        ? prev.filter((id) => id !== permissionId)
        : [...prev, permissionId]
    );
  };

  const handleSavePermissions = async () => {
    if (selectedRoleId === null) {
      message.warning("Select a role first");
      return;
    }
    setLoading((prev) => ({ ...prev, savingPermissions: true }));
    try {
      const res = await fetch(`${API_BASE}/api/rbac/permissions`, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role_id: selectedRoleId,
          permissions: selectedPermissionIds,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.detail || "Failed to update permissions");
      message.success("Permissions updated");
      fetchRoles();
    } catch (error) {
      console.error(error);
      message.error(error.message);
    } finally {
      setLoading((prev) => ({ ...prev, savingPermissions: false }));
    }
  };

  const stats = [
    {
      label: "Roles",
      value: roles.length,
      icon: Crown,
      color: "bg-blue-500",
    },
    {
      label: "Permission Groups",
      value: permissions.length,
      icon: Shield,
      color: "bg-sky-500",
    },
    {
      label: "Total Permissions",
      value: permissionLookup.allPermissions.length,
      icon: ShieldCheck,
      color: "bg-teal-500",
    },
  ];

  return (
    <Layout>
      <div className="min-h-screen bg-blue-50 text-slate-800 py-16 px-4 sm:px-8">
        <div className="max-w-6xl mx-auto space-y-12">
          <section className="rounded-3xl border border-blue-200 bg-white/90 shadow-[0_25px_90px_rgba(15,23,42,0.15)] p-6 sm:p-10 space-y-8">
            <div className="text-center space-y-4">
              <p className="text-xs uppercase tracking-[0.6em] text-blue-500/80">
                Admin Command Center
              </p>
              <h1 className="text-3xl md:text-5xl font-semibold text-slate-900">
                Drive hiring, roles & permissions
              </h1>
              <p className="text-slate-600 max-w-3xl mx-auto">
                Curate opportunities, define who can access each feature, and push
                role updates instantly from one blue-leaning control room.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {stats.map(({ label, value, icon: Icon, color }) => (
                <div
                  key={label}
                  className={`rounded-3xl p-5 ${color} shadow-2xl flex items-center justify-between text-white`}
                >
                  <div>
                    <p className="uppercase text-xs tracking-[0.4em] text-white/80">
                      {label}
                    </p>
                    <p className="text-3xl font-bold">{value}</p>
                  </div>
                  <Icon className="h-10 w-10 text-white/80" />
                </div>
              ))}
            </div>
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-3xl border border-blue-200 bg-white shadow-xl p-6 sm:p-8 space-y-6">
              <header className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.6em] text-blue-500/70">
                    Post Opportunity
                  </p>
                  <h2 className="text-2xl font-semibold text-slate-900">
                    Job Publishing
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Publish curated roles directly to job seekers.
                  </p>
                </div>
                <div className="h-12 w-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-500">
                  <Building2 />
                </div>
              </header>

              <form className="space-y-4" onSubmit={handlePostJob}>
                <input
                  type="text"
                  name="title"
                  placeholder="Job title"
                  value={jobForm.title}
                  onChange={handleJobInput}
                  required
                  className="w-full rounded-2xl bg-white border border-slate-200 px-4 py-3 text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-300"
                />
                <textarea
                  name="description"
                  placeholder="Describe the role"
                  value={jobForm.description}
                  onChange={handleJobInput}
                  rows={4}
                  required
                  className="w-full rounded-2xl bg-white border border-slate-200 px-4 py-3 text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-300"
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    name="company_name"
                    placeholder="Company"
                    value={jobForm.company_name}
                    onChange={handleJobInput}
                    className="rounded-2xl bg-white border border-slate-200 px-4 py-3 text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-300"
                  />
                  <input
                    type="text"
                    name="location"
                    placeholder="Location"
                    value={jobForm.location}
                    onChange={handleJobInput}
                    className="rounded-2xl bg-white border border-slate-200 px-4 py-3 text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-300"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="number"
                    min="0"
                    name="salary"
                    placeholder="Salary"
                    value={jobForm.salary}
                    onChange={handleJobInput}
                    className="rounded-2xl bg-white border border-slate-200 px-4 py-3 text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-300"
                  />
                  <input
                    type="number"
                    min="0"
                    name="experience"
                    placeholder="Experience (years)"
                    value={jobForm.experience}
                    onChange={handleJobInput}
                    className="rounded-2xl bg-white border border-slate-200 px-4 py-3 text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-300"
                  />
                </div>
                <input
                  type="text"
                  name="skills"
                  placeholder="Skills (comma separated)"
                  value={jobForm.skills}
                  onChange={handleJobInput}
                  className="w-full rounded-2xl bg-white border border-slate-200 px-4 py-3 text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-300"
                />
                <button
                  type="submit"
                  disabled={loading.postingJob}
                  className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 font-semibold text-white shadow-lg shadow-blue-200 disabled:opacity-60"
                >
                  {loading.postingJob ? "Publishing..." : "Publish Job"}
                </button>
              </form>
            </div>

            <div className="rounded-3xl border border-blue-200 bg-white shadow-xl p-6 sm:p-8 space-y-6">
              <header className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.6em] text-blue-500/70">
                    Define Guardrails
                  </p>
                  <h2 className="text-2xl font-semibold text-slate-900">
                    Roles & Creation
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Build new roles and curate their access.
                  </p>
                </div>
                <div className="h-12 w-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-500">
                  <Users />
                </div>
              </header>

              <form onSubmit={handleCreateRole} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  placeholder="New role name"
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  className="flex-1 rounded-2xl bg-white border border-slate-200 px-4 py-3 text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-300"
                />
                <button
                  type="submit"
                  disabled={loading.creatingRole}
                  className="px-5 py-3 rounded-2xl bg-blue-500 hover:bg-blue-600 text-white font-semibold disabled:opacity-60 flex items-center justify-center gap-2 shadow-lg shadow-blue-200"
                >
                  <PlusCircle className="h-5 w-5" />
                  Add
                </button>
              </form>

              <div className="space-y-4 max-h-[360px] overflow-y-auto pr-2">
                {roles.map((role) => (
                  <div
                    key={role.id}
                    className={`p-4 rounded-2xl border transition-colors ${
                      selectedRoleId === role.id
                        ? "border-blue-300 bg-blue-50"
                        : "border-slate-200 bg-slate-50"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        className="text-left flex-1"
                        onClick={() => setSelectedRoleId(role.id)}
                      >
                        <p className="font-semibold text-lg text-slate-900">{role.name}</p>
                        <p className="text-sm text-slate-500">
                          {role.permissions?.length || 0} permissions
                        </p>
                      </button>
                      <input
                        type="text"
                        placeholder="Rename"
                        value={roleEdits[role.id] ?? ""}
                        onChange={(e) =>
                          setRoleEdits((prev) => ({
                            ...prev,
                            [role.id]: e.target.value,
                          }))
                        }
                        className="w-32 rounded-xl bg-white border border-slate-200 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-300"
                      />
                      <button
                        onClick={() => handleUpdateRole(role.id)}
                        className="p-2 rounded-xl bg-blue-100 border border-blue-300 text-blue-600 hover:bg-blue-200 transition-colors"
                        title="Save name"
                      >
                        <Save className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteRole(role.id)}
                        className="p-2 rounded-xl bg-rose-100 border border-rose-200 text-rose-500 hover:bg-rose-200 transition-colors"
                        title="Delete role"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    {role.permissions?.length ? (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {role.permissions.slice(0, 6).map((perm) => (
                          <span
                            key={`${role.id}-${perm}`}
                            className="px-3 py-1 rounded-xl bg-white border border-slate-200 text-xs uppercase tracking-[0.2em] text-slate-600"
                          >
                            {perm}
                          </span>
                        ))}
                        {role.permissions.length > 6 && (
                          <span className="text-xs text-slate-500">
                            +{role.permissions.length - 6} more
                          </span>
                        )}
                      </div>
                    ) : (
                      <p className="mt-3 text-xs text-slate-500 italic">
                        No permissions assigned yet.
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-blue-200 bg-white backdrop-blur-xl p-6 sm:p-8 shadow-[0_25px_90px_rgba(15,23,42,0.15)] space-y-6">
            <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.6em] text-blue-500/70">
                  Access Fabric
                </p>
                <h2 className="text-3xl font-semibold text-slate-900">
                  Permission Matrix
                </h2>
                <p className="text-slate-600 mt-2">
                  Align every role with its permissions and publish with a click.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => {
                    fetchPermissions();
                    fetchRoles();
                  }}
                  className="px-4 py-2 rounded-2xl bg-blue-50 border border-blue-200 text-blue-700 hover:bg-blue-100 flex items-center gap-2"
                >
                  <RefreshCcw className="h-4 w-4" /> Refresh
                </button>
                <button
                  onClick={handleSavePermissions}
                  disabled={loading.savingPermissions}
                  className="px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 font-semibold text-white shadow-lg shadow-blue-200 disabled:opacity-60 flex items-center gap-2"
                >
                  <CheckCircle2 className="h-5 w-5" />
                  Save Changes
                </button>
              </div>
            </header>

            <div className="flex flex-col lg:flex-row gap-6">
              <div className="lg:w-1/3 space-y-3 max-h-[360px] overflow-y-auto pr-1">
                {roles.map((role) => (
                  <button
                    key={role.id}
                    className={`w-full text-left p-4 rounded-2xl border transition ${
                      selectedRoleId === role.id
                        ? "bg-blue-50 border-blue-300 text-blue-800"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:border-blue-300"
                    }`}
                    onClick={() => setSelectedRoleId(role.id)}
                  >
                    <p className="font-semibold">{role.name}</p>
                    <p className="text-xs uppercase tracking-[0.4em] text-slate-400 mt-1">
                      {role.permissions?.length || 0} grants
                    </p>
                  </button>
                ))}
              </div>

              <div className="flex-1 space-y-4 max-h-[420px] overflow-y-auto pr-1">
                {selectedRole && (
                  <div className="border border-blue-200 rounded-2xl p-5 bg-blue-50">
                    <p className="text-xs uppercase tracking-[0.4em] text-blue-500/70">
                      Active Role
                    </p>
                    <h3 className="text-xl font-semibold text-slate-900 mt-1">
                      {selectedRole.name}
                    </h3>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {selectedRole.permissions?.length ? (
                        selectedRole.permissions.map((perm) => (
                          <span
                            key={`selected-${perm}`}
                            className="px-3 py-1 rounded-2xl bg-white border border-blue-200 text-xs uppercase tracking-[0.2em] text-blue-700"
                          >
                            {perm}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-500 italic">
                          No permissions assigned yet.
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {permissions.map((category) => (
                  <div
                    key={category.category}
                    className="border border-slate-200 rounded-2xl p-5 bg-white"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="h-10 w-10 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-500">
                        <ScrollText className="h-5 w-5" />
                      </div>
                      <p className="font-semibold uppercase tracking-[0.3em] text-slate-700">
                        {category.category}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      {category.permissions.map((perm) => (
                        <button
                          key={perm.id}
                          onClick={() => togglePermission(perm.id)}
                          className={`px-4 py-2 rounded-2xl border text-sm transition ${
                            selectedPermissionIds.includes(perm.id)
                              ? "bg-emerald-100 border-emerald-300 text-emerald-700"
                              : "bg-slate-50 border-slate-200 text-slate-600 hover:border-blue-300"
                          }`}
                        >
                          {perm.name}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}

                {!permissions.length && (
                  <p className="text-slate-500">No permissions found.</p>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    </Layout>
  );
};

export default AdminDashboard;
