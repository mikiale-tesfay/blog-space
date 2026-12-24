import { useState } from "react";
import { API } from "@/api/Axios";
import { Mail, Lock, Loader2, User, School, MapPin, Hash, ArrowLeft } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { Link, useNavigate } from "react-router-dom";

const RegisterInstitution = () => {
  const registerUser = useAuthStore((state) => state.register);
  const navigate = useNavigate();

  // Institution details
  const [institutionName, setInstitutionName] = useState("");
  const [code, setCode] = useState("");
  const [address, setAddress] = useState("");

  // Admin credentials
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const canSubmit = () => institutionName.trim() && name.trim() && email.trim() && password;

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (!canSubmit()) {
      setError("Please complete all required fields");
      return;
    }

    setLoading(true);
    try {
      const resp = await API.post("/api/users/register-institution", {
        institutionName: institutionName.trim(),
        code: code.trim(),
        address: address.trim(),
        name: name.trim(),
        email: email.trim(),
        password,
      });
      localStorage.setItem("token", resp.data.token);
      registerUser(resp.data);
      navigate("/admin");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full pl-10 pr-4 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-blue-900 outline-none bg-white";

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <form onSubmit={onSubmit} className="w-full max-w-lg">
        <Link to="/auth/register" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 mb-4">
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>
        <h2 className="text-2xl font-bold mb-1">Institution Registration</h2>
        <p className="text-sm text-slate-500 mb-6">Register your school or university — you'll become its admin</p>

        {error && <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-200">{error}</div>}

        {/* INSTITUTION DETAILS */}
        <div className="space-y-4 mb-6">
          <div className="relative">
            <School className="absolute left-3 top-3 text-slate-400" size={18} />
            <input
              type="text"
              className={inputClass}
              placeholder="Institution name (e.g. University of Lagos)"
              value={institutionName}
              onChange={(e) => setInstitutionName(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="relative">
              <Hash className="absolute left-3 top-3 text-slate-400" size={18} />
              <input type="text" className={inputClass} placeholder="Code (optional)" value={code} onChange={(e) => setCode(e.target.value)} />
            </div>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 text-slate-400" size={18} />
              <input
                type="text"
                className={inputClass}
                placeholder="Address (optional)"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* ADMIN CREDENTIALS */}
        <div className="space-y-4">
          <p className="text-sm font-semibold text-slate-700">Admin account</p>
          <div className="relative">
            <User className="absolute left-3 top-3 text-slate-400" size={18} />
            <input type="text" className={inputClass} placeholder="Your full name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="relative">
            <Mail className="absolute left-3 top-3 text-slate-400" size={18} />
            <input type="email" className={inputClass} placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-3 text-slate-400" size={18} />
            <input
              type="password"
              className={inputClass}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-3 text-slate-400" size={18} />
            <input
              type="password"
              className={inputClass}
              placeholder="Confirm password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
        </div>

        <button
          disabled={loading || !canSubmit()}
          className="w-full mt-6 bg-black hover:black/80 disabled:opacity-50 text-white font-bold py-2 rounded flex justify-center items-center gap-2 transition"
        >
          {loading ? <Loader2 className="animate-spin" size={20} /> : "Register Institution"}
        </button>

        <p className="mt-4 text-xs text-slate-400 text-center">
          New institutions are reviewed and activated by the platform team before students can join.
        </p>

        <div className="mt-4 text-center">
          <Link to="/auth/login" className="text-blue-500 hover:underline text-sm">
            Already have an account? Login here
          </Link>
        </div>
      </form>
    </div>
  );
};

export default RegisterInstitution;
