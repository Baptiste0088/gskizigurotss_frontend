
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
          </Route>
          <Route path="/dashboard/:role" element={<Dashboard />} />

        </Route>
      </Routes>

    </div>
  );
}

export default App;

       


