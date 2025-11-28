import React from 'react';
import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav className="bg-black text-white p-4 flex justify-between">
      <h1 className="font-bold text-lg">Form Builder</h1>
      <div>
        <Link to="/" className="px-3">Home</Link>
        <Link to="/builder" className="px-3">Build Form</Link>
        <Link to="/responses" className="px-3">Responses</Link>
      </div>
    </nav>
  );
}
