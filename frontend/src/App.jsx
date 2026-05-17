import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { motion } from "framer-motion";
import { jwtDecode } from "jwt-decode";

// ===============================
// ⚙️ IMPORTANT — CONFIGURE THIS
// ===============================
const API_BASE = "http://localhost:8080/api";

export default function ComplaintSystemFrontend() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [role, setRole] = useState(localStorage.getItem("role"));
  const [email, setEmail] = useState(localStorage.getItem("email"));

  const [loading, setLoading] = useState(false);
  const [complaints, setComplaints] = useState([]);
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [statusFilter, setStatusFilter] = useState("");
  const [showSignup, setShowSignup] = useState(false);

  // ==============================
  // 🔐 LOGIN FORM
  // ==============================
  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });

  // ==============================
  // 🆕 SIGNUP FORM
  // ==============================
  const [signupForm, setSignupForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  // ==============================
  // 🧾 USER COMPLAINT FORM
  // ==============================
  const [complaintForm, setComplaintForm] = useState({
    title: "",
    description: "",
    category: "",
  });

  // ==============================
  // 🔐 LOGIN
  // ==============================
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginForm),
      });

      if (!res.ok) throw new Error("Login failed");

      const data = await res.json();
      const tokenValue = data.token;
      localStorage.setItem("token", tokenValue);

      const decoded = jwtDecode(tokenValue);
      console.log("JWT decoded:", decoded);

      const roleValue =
        decoded.role ||
        decoded.roles?.[0] ||
        decoded.authorities?.[0]?.authority;

      const emailValue = decoded.sub || decoded.email;

      localStorage.setItem("role", roleValue);
      localStorage.setItem("email", emailValue);

      setRole(roleValue);
      setEmail(emailValue);
      setToken(tokenValue);
    } catch (err) {
      alert("Invalid credentials");
    }
  };

  // ==============================
  // 🆕 SIGNUP
  // ==============================
  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(signupForm),
      });

      if (!res.ok) throw new Error("Signup failed");

      alert("User registered successfully ✅ Please login");
      setShowSignup(false);
      setSignupForm({ name: "", email: "", password: "" });
    } catch (err) {
      alert("Signup failed");
    }
  };

  const logout = () => {
    localStorage.clear();
    setToken(null);
    setRole(null);
    setEmail(null);
  };

  // ==============================
  // 📥 ADMIN FETCH
  // ==============================
  const fetchAdminComplaints = async (pageNo = 0) => {
    try {
      setLoading(true);

      let url = `${API_BASE}/admin/complaints?page=${pageNo}&size=5`;
      if (statusFilter) url += `&status=${statusFilter}`;

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Fetch failed");

      const data = await res.json();
      setComplaints(data.content);
      setTotalPages(data.totalPages);
      setPage(pageNo);
    } catch (err) {
      console.error(err);
      alert("Failed to load complaints");
    } finally {
      setLoading(false);
    }
  };

  // ==============================
  // 👥 ADMIN FETCH USERS
  // ==============================
  const fetchUsers = async () => {
    try {
      const res = await fetch(`${API_BASE}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Users fetch failed");

      const data = await res.json();
      setUsers(data);
    } catch (err) {
      console.error(err);
    }
  };

  // ==============================
  // 📥 USER FETCH
  // ==============================
  const fetchUserComplaints = async () => {
    console.log("Email being used:", email);
    if (!email) return;

    try {
      const res = await fetch(`${API_BASE}/user/complaints/${email}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Fetch failed");

      const data = await res.json();
      setComplaints(data);
    } catch (err) {
      console.error(err);
    }
  };

  // ==============================
  // ➕ CREATE COMPLAINT
  // ==============================
  const submitComplaint = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/user/complaints`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(complaintForm),
      });

      if (!res.ok) {
        const txt = await res.text();
        console.error(txt);
        throw new Error("Create failed");
      }

      alert("Complaint created successfully ✅");
      setComplaintForm({ title: "", description: "", category: "" });
      fetchUserComplaints();
    } catch (err) {
      alert("Failed to create complaint");
    }
  };

  // ==============================
  // 🔄 UPDATE STATUS (ADMIN)
  // ==============================
  const updateStatus = async (id, status) => {
    try {
      await fetch(`${API_BASE}/admin/complaints/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      fetchAdminComplaints(page);
    } catch (err) {
      alert("Update failed");
    }
  };

  // ==============================
  // 🔁 EFFECTS
  // ==============================
  useEffect(() => {
    if (!token) return;

    if (role === "ROLE_ADMIN") {
      fetchAdminComplaints(0);
      fetchUsers();
    } else {
      fetchUserComplaints();
    }
  }, [token, statusFilter]);

  // ==============================
  // 🔐 AUTH SCREENS
  // ==============================
  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-200 p-6">
        <Card className="w-full max-w-md shadow-xl rounded-2xl">
          <CardContent className="p-6">
            <h2 className="text-2xl font-bold mb-4 text-center">
              {showSignup ? "Register" : "Login"}
            </h2>

            {!showSignup ? (
              <form onSubmit={handleLogin} className="grid gap-4">
                <Input
                  placeholder="Email"
                  value={loginForm.email}
                  onChange={(e) =>
                    setLoginForm({ ...loginForm, email: e.target.value })
                  }
                  required
                />

                <Input
                  type="password"
                  placeholder="Password"
                  value={loginForm.password}
                  onChange={(e) =>
                    setLoginForm({ ...loginForm, password: e.target.value })
                  }
                  required
                />

                <Button type="submit" className="w-full">
                  Login
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowSignup(true)}
                >
                  New user? Register
                </Button>
              </form>
            ) : (
              <form onSubmit={handleSignup} className="grid gap-4">
                <Input
                  placeholder="Name"
                  value={signupForm.name}
                  onChange={(e) =>
                    setSignupForm({ ...signupForm, name: e.target.value })
                  }
                  required
                />

                <Input
                  placeholder="Email"
                  value={signupForm.email}
                  onChange={(e) =>
                    setSignupForm({ ...signupForm, email: e.target.value })
                  }
                  required
                />

                <Input
                  type="password"
                  placeholder="Password"
                  value={signupForm.password}
                  onChange={(e) =>
                    setSignupForm({ ...signupForm, password: e.target.value })
                  }
                  required
                />

                <Button type="submit" className="w-full">
                  Register
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowSignup(false)}
                >
                  Back to Login
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // ==============================
  // 👤 USER DASHBOARD
  // ==============================
  if (role === "ROLE_USER") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-200 p-6">
        <div className="max-w-4xl mx-auto grid gap-6">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold">User Dashboard</h1>
            <Button variant="destructive" onClick={logout}>
              Logout
            </Button>
          </div>

          {/* CREATE COMPLAINT */}
          <Card className="rounded-2xl shadow">
            <CardContent className="p-6 grid gap-4">
              <h2 className="text-xl font-semibold">Create Complaint</h2>

              <form onSubmit={submitComplaint} className="grid gap-3">
                <Input
                  placeholder="Title"
                  value={complaintForm.title}
                  onChange={(e) =>
                    setComplaintForm({
                      ...complaintForm,
                      title: e.target.value,
                    })
                  }
                  required
                />

                <Input
                  placeholder="Category"
                  value={complaintForm.category}
                  onChange={(e) =>
                    setComplaintForm({
                      ...complaintForm,
                      category: e.target.value,
                    })
                  }
                  required
                />

                <Input
                  placeholder="Description"
                  value={complaintForm.description}
                  onChange={(e) =>
                    setComplaintForm({
                      ...complaintForm,
                      description: e.target.value,
                    })
                  }
                  required
                />

                <Button type="submit">Submit Complaint</Button>
              </form>
            </CardContent>
          </Card>

          {/* USER COMPLAINT LIST */}
          <Card className="rounded-2xl shadow">
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold mb-3">My Complaints</h2>

              {complaints.length === 0 && <p>No complaints yet.</p>}

              <div className="grid gap-3">
                {complaints.map((c) => (
                  <Card key={c.id} className="rounded-xl">
                    <CardContent className="p-4">
                      <h3 className="font-semibold">{c.title}</h3>
                      <p className="text-sm text-gray-600">{c.description}</p>
                      <p className="text-xs mt-1">Category: {c.category}</p>
                      <div className="text-xs mt-2 font-medium bg-slate-200 px-2 py-1 rounded w-fit">
                        {c.status}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // ==============================
  // 🧾 ADMIN DASHBOARD
  // ==============================
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-200 p-6">
      <div className="max-w-7xl mx-auto grid gap-6">
        <div className="flex justify-between items-center">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-bold"
          >
            Admin Complaint Dashboard
          </motion.h1>

          <Button variant="destructive" onClick={logout}>
            Logout
          </Button>
        </div>

        {/* FILTER */}
        <Card className="rounded-2xl shadow">
          <CardContent className="p-4 flex gap-4 items-center">
            <span className="font-medium">Filter by status:</span>

            <Select
              value={statusFilter || "ALL"}
              onValueChange={(val) =>
                setStatusFilter(val === "ALL" ? "" : val)
              }
            >
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">ALL</SelectItem>
                <SelectItem value="OPEN">OPEN</SelectItem>
                <SelectItem value="IN_PROGRESS">IN_PROGRESS</SelectItem>
                <SelectItem value="RESOLVED">RESOLVED</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* COMPLAINT LIST */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {loading && <p>Loading complaints...</p>}

          {complaints.map((c) => (
            <Card key={c.id} className="rounded-2xl shadow-md">
              <CardContent className="p-4 grid gap-2">
                <h3 className="font-semibold text-lg">{c.title}</h3>
                <p className="text-sm text-gray-600">{c.description}</p>

                <div className="text-xs font-medium bg-slate-200 px-2 py-1 rounded w-fit">
                  {c.status}
                </div>

                <Select onValueChange={(val) => updateStatus(c.id, val)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Update status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="OPEN">OPEN</SelectItem>
                    <SelectItem value="IN_PROGRESS">IN_PROGRESS</SelectItem>
                    <SelectItem value="RESOLVED">RESOLVED</SelectItem>
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* USERS LIST */}
        <Card className="rounded-2xl shadow">
          <CardContent className="p-6">
            <h2 className="text-xl font-semibold mb-3">Registered Users</h2>

            {users.length === 0 && <p>No users found.</p>}

            <div className="grid gap-2">
              {users.map((u, idx) => (
                <div
                  key={idx}
                  className="p-3 border rounded-lg flex justify-between"
                >
                  <span>{u.email}</span>
                  <span className="text-xs bg-slate-200 px-2 py-1 rounded">
                    {u.role || "USER"}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* PAGINATION */}
        <div className="flex justify-center gap-2">
          <Button
            disabled={page === 0}
            onClick={() => fetchAdminComplaints(page - 1)}
          >
            Prev
          </Button>

          <span className="px-3 py-2 text-sm">
            Page {page + 1} of {totalPages}
          </span>

          <Button
            disabled={page + 1 >= totalPages}
            onClick={() => fetchAdminComplaints(page + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
