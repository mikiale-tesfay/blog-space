import { GraduationCap, Briefcase, School, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const ROLES = [
  {
    title: "Student",
    description: "Join your university as a student. Pick your school, department and class.",
    to: "/auth/register/student",
    icon: GraduationCap,
    color: "from-blue-500 to-indigo-500",
  },
  {
    title: "Teacher",
    description: "Join your institution as a lecturer. Pick your school, department, subject and classes.",
    to: "/auth/register/teacher",
    icon: Briefcase,
    color: "from-emerald-500 to-teal-500",
  },
  {
    title: "Institution Admin",
    description: "Register your university or school and become its administrator. Requires platform approval.",
    to: "/auth/register/institution",
    icon: School,
    color: "from-orange-500 to-red-500",
  },
];

const Register = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-3xl">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-slate-900">Join CampusHub</h1>
          <p className="text-slate-500 mt-2">Choose how you want to get started</p>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {ROLES.map((role) => (
            <Link
              key={role.title}
              to={role.to}
              className="group bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-lg hover:border-slate-300 transition-all flex flex-col"
            >
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${role.color} text-white flex items-center justify-center mb-5 shadow-md`}>
                <role.icon className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 mb-2">{role.title}</h2>
              <p className="text-sm text-slate-500 leading-relaxed flex-1">{role.description}</p>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-blue-700 group-hover:gap-2 transition-all">
                Get started <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          ))}
        </div>

        <p className="text-center mt-8 text-sm text-slate-500">
          Already have an account?{" "}
          <Link to="/auth/login" className="text-blue-600 hover:underline font-semibold">
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
