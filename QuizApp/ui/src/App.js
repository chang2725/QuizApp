import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
// Import your components here
import Start from './template/menu';
import StudentPage from './template/ans'; // Example for a Student component
import StaffPage from './template/qus'; // Example for a Staff component

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Start />} />
          <Route path="/mcq" element={<StudentPage />} />
          <Route path="/staff" element={<StaffPage />} />
          {/* Add more routes as needed */}
        </Routes>
      </div>
    </Router>
  );
}

export default App;
