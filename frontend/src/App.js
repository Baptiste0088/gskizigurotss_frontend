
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

        </Route>
      </Routes>

    </div>
  );
}

export default App;

       


