import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import FormBuilder from './components/FormBuilder';
import FormViewer from './components/FormViewer';
import ResponsesList from './components/Responses';

function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/builder" element={<FormBuilder />} />
        <Route path="/form/:formId" element={<FormViewer />} />
        <Route path="/responses" element={<ResponsesList />} />
        <Route path="/" element={<div className="p-4">Welcome to Form Builder App</div>} />
      </Routes>
    </Router>
  );
}

export default App;
