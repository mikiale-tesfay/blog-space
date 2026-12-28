import React from "react";
import Home from "./pages/Home";
import Register from "./auth/Register";
import Login from "./auth/Login";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import CreatePost from "./pages/posts/CreatePost";
import { AuthProvider } from "./context/AuthContext";
import AllUsers from "./pages/users/AllUsers";
import PostDetail from "./pages/posts/PostDetail";

import UserProfile from "./pages/users/UserProfile";
import Settings from "./pages/Settings";
import HomePageLoader from "./components/Loaders/Homepage";

// TEACHER
import Quize from "./pages/accademy/Quize";
import MyStudents from "./pages/accademy/teachers/MyStudents";
import Assignments from "./pages/accademy/teachers/Assignments";
import Classes from "./pages/admin/Classes";
import Subjects from "./pages/admin/Subjects";
import Teachers from "./pages/accademy/teachers/Teachers";
import TeacherDashboard from "./components/layout/TeacherDashboard";
import RegisterAcademy from "./auth/RegisterAcademy";
import RegisterInstitution from "./auth/RegisterInstitution";
import Quizzes from "./pages/TeacherDashboard/Quizzes";
import Assessments from "./pages/TeacherDashboard/Assessments";
import Resources from "./pages/TeacherDashboard/Resources";
import Messages from "./pages/TeacherDashboard/Messages";
import TSettings from "./pages/TeacherDashboard/Settings";

// STUDENTS
import SQuizzes from "./pages/studentDashboard/SQuizzes";
import StudentDashboard from "./components/layout/StudentDashboard";
import SQuizDetails from "./pages/studentDashboard/SQuizDetails";
import StudentHomePage from "./pages/studentDashboard/HomePage";
import Courses from "./pages/studentDashboard/Courses";
import SSubjectAssessments from "./pages/studentDashboard/SSubjectAssessments";
import QuizSubmissions from "./pages/TeacherDashboard/QuizSubmissions";
import HomeLayout from "./components/layout/HomeLayout";
import SAssessmentDetails from "./pages/studentDashboard/SAssessmentDetails";
import Resources1 from "./pages/TeacherDashboard/ResourceForm";
import Community from "./pages/accademy/Community";
import CreateChapters from "./pages/admin/CreateChapters";
import SelectClass from "./pages/TeacherDashboard/SelectClass";
import GroupsPage from "./pages/TeacherDashboard/Groups";
import SMessages from "./pages/studentDashboard/SMessages";
import SSettings from "./pages/studentDashboard/SSettings";
import SChat from "./pages/studentDashboard/SChat";
import SNotifications from "./pages/studentDashboard/SNotifications";
import Chapters from "./pages/studentDashboard/Chapters";
import TeacherDashboardOverview from "./pages/TeacherDashboard/TeacherDashboardOverview";
import PlaceholderPage from "./pages/TeacherDashboard/PlaceholderPage";
import SavedPosts from "./pages/posts/SavedPosts";
import Communities from "./pages/Communities";
import LandingPage from "./pages/LandingPage";
import AdminDashboard from "./components/layout/AdminDashboard";
import Departments from "./pages/admin/Departments";
import DepartmentDetail from "./pages/admin/DepartmentDetail";
import DepartmentClasses from "./pages/admin/DepartmentClasses";
import DepartmentSubjects from "./pages/admin/DepartmentSubjects";
import ClassDetail from "./pages/admin/ClassDetail";
import AdminTeachers from "./pages/admin/AdminTeachers";
import School from "./pages/admin/School";
import StudentProfile from "./pages/studentDashboard/StudentProfile";
import QuizWizard from "./components/pages/QuizBuilder/QuizWizard";
import Results from "./pages/TeacherDashboard/Results";

const App = () => {
  return (
    <div className="">
      <AuthProvider>
        <BrowserRouter>
          <div className="">
            <Routes>
              <Route path="/loader" element={<HomePageLoader />} />

              <Route path="/" element={<LandingPage />} />

              {/* HOME LAYOUT */}
              <Route path="/campus/community" element={<HomeLayout />}>
                <Route index element={<Home />} />
                <Route path="posts/:id" element={<PostDetail />} />
                <Route path="saved" element={<SavedPosts />} />
                <Route path="users/:id" element={<UserProfile />} />
                <Route path="communities" element={<Communities />} />
              </Route>

              <Route path="/teacher/select" element={<SelectClass />} />

              {/* Admin Dashboard */}
              <Route path="/admin" element={<AdminDashboard />}>
                <Route index element={<Navigate to="departments" replace />} />
                <Route path="departments" element={<Departments />} />
                <Route path="departments/:departmentId" element={<DepartmentDetail />} />
                <Route path="departments/:departmentId/classes" element={<DepartmentClasses />} />
                <Route path="departments/:departmentId/subjects" element={<DepartmentSubjects />} />
                <Route path="classes/:classId" element={<ClassDetail />} />
                <Route path="teachers" element={<AdminTeachers />} />
                <Route path="school" element={<School />} />
              </Route>

              {/* TEACHER DASHBOARD */}
              <Route path="create-quiz" element={<QuizWizard />} />
              <Route path="/teacher-dashboard" element={<TeacherDashboard />}>
                <Route path="" element={<TeacherDashboardOverview />} />
                <Route path="quizzes" element={<Quizzes />} />
                <Route path="quizzes/:quizId/submissions" element={<QuizSubmissions />} />
                <Route path="assessments" element={<Assessments />} />
                <Route path="groups" element={<GroupsPage />} />
                <Route path="settings" element={<PlaceholderPage title="Settings" />} />
                <Route path="messages" element={<Messages />} />
                <Route path="students" element={<Results />} />
                <Route path="attendance" element={<PlaceholderPage title="Attendance" />} />
                <Route path="calendar" element={<PlaceholderPage title="Calendar" />} />
                <Route path="announcements" element={<PlaceholderPage title="Announcements" />} />
                <Route path="profile" element={<PlaceholderPage title="Profile" />} />
                <Route path="support" element={<PlaceholderPage title="Support" />} />
              </Route>

              {/* STUDENT DASHBOARD */}
              <Route path="/quizzes/:id" element={<SQuizDetails />} />
              <Route path="/student-dashboard" element={<StudentDashboard />}>
                <Route path="home" element={<StudentHomePage />} />
                <Route path="courses" element={<Courses />} />
                <Route path="quizzes" element={<SQuizzes />} />
                <Route path="assessments" element={<SSubjectAssessments />} />
                <Route path="assessments/:id" element={<SAssessmentDetails />} />
                <Route path="community" element={<PlaceholderPage title="Chats / Messages" />} />
                <Route path="messages" element={<SMessages />} />
                <Route path="notifications" element={<PlaceholderPage title="Notifications" />} />
                <Route path="settings" element={<PlaceholderPage title="Settings" />} />
                <Route path="chat" element={<SChat />} />
                <Route path="profile" element={<PlaceholderPage title="Student Profile" />} />
              </Route>

              {/* Auth */}
              <Route path="/auth/login" element={<Login />} />
              <Route path="/auth/register" element={<Register />} />
              <Route path="/auth/register/student" element={<RegisterAcademy role="student" />} />
              <Route path="/auth/register/teacher" element={<RegisterAcademy role="teacher" />} />
              <Route path="/auth/register/institution" element={<RegisterInstitution />} />
              <Route path="/auth/student/register" element={<RegisterAcademy role="student" />} />

              {/* Post */}
              <Route path="/create-post" element={<CreatePost />} />

              {/* Users */}
              <Route path="/users" element={<AllUsers />} />

              <Route path="/settings" element={<Settings />} />
              {/* <Route path="/editor" element={<Editor />} /> */}

              {/* Accademy */}
              <Route path="/quiz" element={<Quize />} />
              <Route path="/my-class" element={<MyStudents />} />
              <Route path="/teacher/assignments" element={<Assignments />} />
              <Route path="/add-class" element={<Classes />} />
              <Route path="/teachers/register" element={<Teachers />} />
              <Route path="/resources/:subjectId" element={<Resources />} />
              <Route path="/subjects/:subjectId/chapters" element={<Chapters />} />
              <Route path="/subjects/:subjectId/quizzes" element={<SQuizzes />} />
              <Route path="/subjects/:subjectId/assessments" element={<SSubjectAssessments />} />

              {/* Practice */}
              <Route path="/resources" element={<Resources1 />} />
              <Route path="/community" element={<Community />} />
              <Route path="/students/register" element={<RegisterAcademy role="student" />} />
              <Route path="create-subject" element={<Subjects />} />
              <Route path="/create-chapters" element={<CreateChapters />} />
            </Routes>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </div>
  );
};

export default App;
{
  /* <Route path="/user/:userId/posts" element={<UserPosts />} /> */
}
