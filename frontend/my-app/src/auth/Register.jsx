import { useEffect, useState } from "react";
import { API } from "@/api/Axios";
import { Mail, Lock, Loader2, User, GraduationCap, Briefcase } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { NavLink, useNavigate } from "react-router-dom";

const Register = () => {
  const registerUser = useAuthStore((state) => state.register);
  const navigate = useNavigate();

  const [role, setRole] = useState("student"); // "student" | "teacher"

  // Academic selections
  const [schools, setSchools] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [schoolId, setSchoolId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [classId, setClassId] = useState(""); // student
  const [subjectId, setSubjectId] = useState(""); // teacher
  const [selectedClasses, setSelectedClasses] = useState([]); // teacher

  // Credentials
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load schools, classes, subjects once
  useEffect(() => {
    const init = async () => {
      try {
        const [schoolsRes, classesRes, subjectsRes] = await Promise.all([
          API.get("/api/schools"),
          API.get("/api/classes"),
          API.get("/api/subjects"),
        ]);
        setSchools(schoolsRes.data.schools || []);
        setClasses(classesRes.data.classes || []);
        setSubjects(subjectsRes.data.subjects || []);
      } catch (err) {
        console.log(err);
        setError("Failed to load registration options");
      }
    };
    init();
  }, []);

  // Load departments when school changes
  useEffect(() => {
    const getDepartments = async () => {
      if (!schoolId) {
        setDepartments([]);
        return;
      }
      try {
        const res = await API.get(`/api/departments?schoolId=${schoolId}`);
        setDepartments(res.data.departments || []);
      } catch (err) {
        console.log(err);
      }
    };
    getDepartments();
    setDepartmentId("");
    setClassId("");
    setSubjectId("");
    setSelectedClasses([]);
  }, [schoolId]);

  // Reset downstream selections when department changes
  useEffect(() => {
    setClassId("");
    setSubjectId("");
    setSelectedClasses([]);
  }, [departmentId]);

  const selectedDepartment = departments.find((d) => d._id === departmentId);

  // Student: classes whose department name matches the selected department
  const studentClasses = classes.filter((c) => selectedDepartment && c.department === selectedDepartment.name);

  // Teacher: subjects that belong to the selected department
  const teacherSubjects = subjects.filter((s) => s.department && (s.department._id === departmentId || s.department === departmentId));

  // Teacher: classes matching the department name
  const teacherClasses = classes.filter((c) => selectedDepartment && c.department === selectedDepartment.name);

  const toggleClass = (id) => {
    setSelectedClasses((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]));
  };

  const canSubmit = () => {
    if (!name.trim() || !email.trim() || !password || !schoolId || !departmentId) return false;
    if (role === "student") return !!classId;
    return !!subjectId && selectedClasses.length > 0;
  };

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
      const payload = {
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        schoolId,
        departmentId,
        ...(role === "student" ? { classId } : { subjectId, classes: selectedClasses }),
      };

      const resp = await API.post("/api/users/register-role", payload);
      localStorage.setItem("token", resp.data.token);
      registerUser(resp.data);

      navigate(resp.data.role === "teacher" ? "/teacher-dashboard" : "/student-dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-900 outline-none bg-white";
  const selectClass = "w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-900 outline-none bg-white";

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <form onSubmit={onSubmit} className="w-full max-w-lg bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
        <h2 className="text-2xl font-bold mb-1">Create Account</h2>
        <p className="text-sm text-slate-500 mb-6">Join as a student or teacher</p>

        {error && <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-200">{error}</div>}

        {/* ROLE SELECT */}
        <div className="grid grid-cols-2 gap-2 mb-6">
          <button
            type="button"
            onClick={() => {
              setRole("student");
              setDepartmentId("");
              setClassId("");
              setSubjectId("");
              setSelectedClasses([]);
            }}
            className={`flex items-center justify-center gap-2 py-2 rounded-lg border font-semibold transition ${
              role === "student" ? "bg-blue-600 text-white border-blue-600" : "border-slate-300 text-slate-600 hover:bg-slate-50"
            }`}
          >
            <GraduationCap size={18} /> Student
          </button>
          <button
            type="button"
            onClick={() => {
              setRole("teacher");
              setDepartmentId("");
              setClassId("");
              setSubjectId("");
              setSelectedClasses([]);
            }}
            className={`flex items-center justify-center gap-2 py-2 rounded-lg border font-semibold transition ${
              role === "teacher" ? "bg-blue-600 text-white border-blue-600" : "border-slate-300 text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Briefcase size={18} /> Teacher
          </button>
        </div>

        {/* ACADEMIC DETAILS */}
        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-sm font-medium mb-1">School / University</label>
            <select value={schoolId} onChange={(e) => setSchoolId(e.target.value)} className={selectClass}>
              <option value="">Select your school</option>
              {schools.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name}
                </option>
              ))}
            </select>
            {schools.length === 0 && <p className="text-xs text-slate-400 mt-1">No schools available yet.</p>}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Department</label>
            <select value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} className={selectClass} disabled={!schoolId}>
              <option value="">{schoolId ? "Select your department" : "Select a school first"}</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          {role === "student" ? (
            <div>
              <label className="block text-sm font-medium mb-1">Class</label>
              <select value={classId} onChange={(e) => setClassId(e.target.value)} className={selectClass} disabled={!departmentId}>
                <option value="">{departmentId ? "Select your class" : "Select a department first"}</option>
                {studentClasses.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {departmentId && studentClasses.length === 0 && <p className="text-xs text-slate-400 mt-1">No classes found for this department.</p>}
            </div>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium mb-1">Subject</label>
                <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className={selectClass} disabled={!departmentId}>
                  <option value="">{departmentId ? "Select your subject" : "Select a department first"}</option>
                  {teacherSubjects.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                {departmentId && teacherSubjects.length === 0 && <p className="text-xs text-slate-400 mt-1">No subjects found for this department.</p>}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Classes you teach</label>
                <div className="border border-slate-300 rounded-lg p-2 max-h-40 overflow-y-auto space-y-1">
                  {teacherClasses.length === 0 && <p className="text-xs text-slate-400 px-1">No classes found for this department.</p>}
                  {teacherClasses.map((c) => (
                    <label key={c._id} className="flex items-center gap-2 text-sm px-1 py-1 hover:bg-slate-50 rounded cursor-pointer">
                      <input type="checkbox" checked={selectedClasses.includes(c._id)} onChange={() => toggleClass(c._id)} />
                      {c.name}
                    </label>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* CREDENTIALS */}
        <div className="space-y-4">
          <div className="relative">
            <User className="absolute left-3 top-3 text-slate-400" size={18} />
            <input type="text" className={inputClass} placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="relative">
            <Mail className="absolute left-3 top-3 text-slate-400" size={18} />
            <input type="email" className={inputClass} placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-3 text-slate-400" size={18} />
            <input type="password" className={inputClass} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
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
          className="w-full mt-6 bg-blue-800 hover:bg-blue-900 disabled:opacity-50 text-white font-bold py-2 rounded-lg flex justify-center items-center gap-2 transition"
        >
          {loading ? <Loader2 className="animate-spin" size={20} /> : `Sign Up as ${role === "student" ? "Student" : "Teacher"}`}
        </button>

        <div className="mt-4 text-center">
          <NavLink to="/auth/login" className="text-blue-500 hover:underline text-sm">
            Already have an account? Login here
          </NavLink>
        </div>
      </form>
    </div>
  );
};

export default Register;
