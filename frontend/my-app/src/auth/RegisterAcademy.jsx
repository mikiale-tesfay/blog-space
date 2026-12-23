import { useEffect, useState } from "react";
import { API } from "@/api/Axios";
import { Mail, Lock, Loader2, User, ArrowLeft } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";
import { Link, useNavigate } from "react-router-dom";

const RegisterAcademy = ({ role }) => {
  const registerUser = useAuthStore((state) => state.register);
  const navigate = useNavigate();
  const isTeacher = role === "teacher";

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

  // Load approved schools once
  useEffect(() => {
    const init = async () => {
      try {
        const schoolsRes = await API.get("/api/schools");
        setSchools(schoolsRes.data.schools || []);
      } catch (err) {
        console.log(err);
        setError("Failed to load registration options");
      }
    };
    init();
  }, []);

  // Load departments, classes and subjects when school changes
  useEffect(() => {
    const getAcademicOptions = async () => {
      if (!schoolId) {
        setDepartments([]);
        setClasses([]);
        setSubjects([]);
        return;
      }
      try {
        const [departmentsRes, classesRes, subjectsRes] = await Promise.all([
          API.get(`/api/departments?schoolId=${schoolId}`),
          API.get(`/api/classes?schoolId=${schoolId}`),
          API.get(`/api/subjects/admin?schoolId=${schoolId}`),
        ]);
        setDepartments(departmentsRes.data.departments || []);
        setClasses(classesRes.data.classes || []);
        setSubjects(subjectsRes.data.subjects || []);
      } catch (err) {
        console.log(err);
      }
    };
    getAcademicOptions();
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

  // Classes whose department name matches the selected department
  const deptClasses = classes.filter((c) => selectedDepartment && c.department === selectedDepartment.name);

  // Subjects that belong to the selected department (teacher only)
  const deptSubjects = subjects.filter((s) => s.department && (s.department._id === departmentId || s.department === departmentId));

  const toggleClass = (id) => {
    setSelectedClasses((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]));
  };

  const canSubmit = () => {
    if (!name.trim() || !email.trim() || !password || !schoolId || !departmentId) return false;
    if (isTeacher) return !!subjectId && selectedClasses.length > 0;
    return !!classId;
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
        ...(isTeacher ? { subjectId, classes: selectedClasses } : { classId }),
      };

      const resp = await API.post("/api/users/register-role", payload);
      localStorage.setItem("token", resp.data.token);
      registerUser(resp.data);

      navigate(isTeacher ? "/teacher-dashboard" : "/student-dashboard");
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
        <Link to="/auth/register" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 mb-4">
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>
        <h2 className="text-2xl font-bold mb-1">{isTeacher ? "Teacher" : "Student"} Registration</h2>
        <p className="text-sm text-slate-500 mb-6">Tell us about your institution and yourself</p>

        {error && <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-200">{error}</div>}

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
            {schools.length === 0 && <p className="text-xs text-slate-400 mt-1">No schools available yet — your institution hasn't joined.</p>}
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
            {schoolId && departments.length === 0 && <p className="text-xs text-slate-400 mt-1">No departments found for this school.</p>}
          </div>

          {!isTeacher ? (
            <div>
              <label className="block text-sm font-medium mb-1">Class</label>
              <select value={classId} onChange={(e) => setClassId(e.target.value)} className={selectClass} disabled={!departmentId}>
                <option value="">{departmentId ? "Select your class" : "Select a department first"}</option>
                {deptClasses.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {departmentId && deptClasses.length === 0 && <p className="text-xs text-slate-400 mt-1">No classes found for this department.</p>}
            </div>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium mb-1">Subject</label>
                <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className={selectClass} disabled={!departmentId}>
                  <option value="">{departmentId ? "Select your subject" : "Select a department first"}</option>
                  {deptSubjects.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                {departmentId && deptSubjects.length === 0 && <p className="text-xs text-slate-400 mt-1">No subjects found for this department.</p>}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Classes you teach</label>
                <div className="border border-slate-300 rounded-lg p-2 max-h-40 overflow-y-auto space-y-1">
                  {deptClasses.length === 0 && <p className="text-xs text-slate-400 px-1">No classes found for this department.</p>}
                  {deptClasses.map((c) => (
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
          className="w-full mt-6 bg-blue-800 hover:bg-blue-900 disabled:opacity-50 text-white font-bold py-2 rounded-lg flex justify-center items-center gap-2 transition"
        >
          {loading ? <Loader2 className="animate-spin" size={20} /> : `Sign Up as ${isTeacher ? "Teacher" : "Student"}`}
        </button>

        <div className="mt-4 text-center">
          <Link to="/auth/login" className="text-blue-500 hover:underline text-sm">
            Already have an account? Login here
          </Link>
        </div>
      </form>
    </div>
  );
};

export default RegisterAcademy;
