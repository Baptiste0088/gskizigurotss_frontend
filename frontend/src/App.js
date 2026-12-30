
import './App.css';
import { Routes, Route } from 'react-router-dom';
import { Home } from './pages/Home';
import { About } from './pages/About';
import { Academics } from './pages/Academics';
import { Admission } from './pages/Admission';
import {Student} from './pages/Student';
import { Events } from './pages/Events';
import { Contact } from './pages/Contact';
import { Layout } from './components/Layout';
import { Join } from './pages/Join';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Dashboard } from './pages/Dashboard';
import { AdminLayout } from './pages/AdminLayout';
import { ParentLayout } from './pages/ParentLayout';
import { BursarLayout } from './pages/BursarLayout';
import { BursarClasses } from './pages/BursarClasses';
import { BursarStudents } from './pages/BursarStudents';
import { TeacherLayout } from './pages/TeacherLayout';
import { DisciplineLayout } from './pages/DisciplineLayout';
import { DisciplineMaster } from './pages/DisciplineMaster';
import { DOSLayout } from './pages/DOSLayout';
import { DOSMaster } from './pages/DOSMaster';
import { ParentRecords } from './pages/ParentRecords';


function App() {
  return (
    <div className="App">

      <Routes>

        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/academics" element={<Academics />} />
          <Route path="/admission" element={<Admission />} />
          <Route path="/students" element={<Student />} />
          <Route path="/events" element={<Events />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/join" element={<Join />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/dashboard/bursar" element={<BursarLayout />}>
            <Route index element={<Dashboard role="bursar" />} />
            <Route path="classes" element={<BursarClasses />} />
            <Route path="students" element={<BursarStudents />} />
          </Route>
          <Route path="/dashboard/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard role="admin" />} />
            <Route path="users" element={<Dashboard role="admin" />} />
            <Route path="approvals" element={<Dashboard role="admin" />} />
            <Route path="reports" element={<Dashboard role="admin" />} />
            <Route path="parent-student" element={<Dashboard role="admin" />} />
            <Route path="teacher-class" element={<Dashboard role="admin" />} />
            <Route path="admission" element={<Dashboard role="admin" />} />
          </Route>
          <Route path="/dashboard/parent" element={<ParentLayout />}>
            <Route index element={<Dashboard role="parent" />} />
            <Route path="students" element={<Dashboard role="parent" />} />
            <Route path="progress" element={<Dashboard role="parent" />} />
            <Route path="payments" element={<Dashboard role="parent" />} />
            <Route path="marks" element={<ParentRecords recordType="marks" />} />
            <Route path="discipline" element={<ParentRecords recordType="discipline" />} />
          </Route>
          <Route path="/dashboard/teacher" element={<TeacherLayout />}>
            <Route index element={<Dashboard role="teacher" />} />
            <Route path="classes" element={<Dashboard role="teacher" />} />
            <Route path="students" element={<Dashboard role="teacher" />} />
            <Route path="assessments" element={<Dashboard role="teacher" />} />
          </Route>
          <Route path="/dashboard/dod" element={<DisciplineLayout />}>
            <Route index element={<DisciplineMaster />} />
            <Route path="student-behaviour" element={<DisciplineMaster />} />
            <Route path="discipline-records" element={<DisciplineMaster />} />
            <Route path="student-warnings" element={<DisciplineMaster />} />
            <Route path="punishments" element={<DisciplineMaster />} />
            <Route path="student-permissions" element={<DisciplineMaster />} />
            <Route path="attendance-monitoring" element={<DisciplineMaster />} />
            <Route path="parent-communication" element={<DisciplineMaster />} />
            <Route path="student-collaboration" element={<DisciplineMaster />} />
            <Route path="discipline-reports" element={<DisciplineMaster />} />
          </Route>
          <Route path="/dashboard/dos" element={<DOSLayout />}>
            <Route index element={<DOSMaster />} />
            <Route path="teacher-management" element={<DOSMaster />} />
            <Route path="student-academic-records" element={<DOSMaster />} />
            <Route path="academic-progress" element={<DOSMaster />} />
            <Route path="class-management" element={<DOSMaster />} />
            <Route path="subject-management" element={<DOSMaster />} />
            <Route path="student-consultation" element={<DOSMaster />} />
            <Route path="marks-management" element={<DOSMaster />} />
          </Route>
          <Route path="/dashboard/:role" element={<Dashboard />} />

        </Route>
      </Routes>

    </div>
  );
}

export default App;

       


