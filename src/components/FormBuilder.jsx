import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function FormBuilder() {
  const [baseId, setBaseId] = useState('');
  const [tableId, setTableId] = useState('');
  const [fields, setFields] = useState([]);
  const [questions, setQuestions] = useState([]);

  const fetchFields = async () => {
    if (!baseId || !tableId) return;
    try {
      const res = await axios.get(`https://bustbrainbackend.onrender.com/api/forms/fields?baseId=${baseId}&tableId=${tableId}`);
      setFields(res.data);
      setQuestions(res.data.map(f => ({
        questionKey: f.id,
        fieldId: f.id,
        fieldName: f.name,
        label: f.name,
        type: f.type,
        required: false,
        conditionalRules: null
      })));
    } catch (err) {
      console.error('Failed to fetch fields:', err);
      alert('Failed to fetch fields. Check baseId, tableId, and PAT.');
    }
  };

  const handleSubmit = async () => {
    if (!baseId || !tableId || questions.length === 0) {
      alert('Please enter Base ID, Table ID, and fetch fields first.');
      return;
    }
    try {
      await axios.post('https://bustbrainbackend.onrender.com/api/forms', {
        baseId,
        tableId,
        questions
      });
      alert('Form created successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to create form.');
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-2">Build Form (Manual IDs)</h2>

      <div className="mb-2">
        <label>Base ID:</label>
        <input type="text" value={baseId} onChange={e => setBaseId(e.target.value)} className="border p-1 w-full"/>
      </div>

      <div className="mb-2">
        <label>Table ID:</label>
        <input type="text" value={tableId} onChange={e => setTableId(e.target.value)} className="border p-1 w-full"/>
      </div>

      <button onClick={fetchFields} className="bg-black text-white px-4 py-2 mb-2 rounded">Fetch Fields</button>

      {questions.length > 0 && (
        <div className="mb-2">
          <h3>Questions:</h3>
          {questions.map((q, idx) => (
            <div key={q.questionKey} className="flex gap-2 mb-1">
              <input type="text" value={q.label} onChange={e => {
                const updated = [...questions];
                updated[idx].label = e.target.value;
                setQuestions(updated);
              }} className="border p-1 flex-1"/>
              <label>
                <input type="checkbox" checked={q.required} onChange={e => {
                  const updated = [...questions];
                  updated[idx].required = e.target.checked;
                  setQuestions(updated);
                }}/> Required
              </label>
            </div>
          ))}
        </div>
      )}

      <button onClick={handleSubmit} className="bg-black text-white px-4 py-2 mt-2 rounded ml-2">Create Form</button>
    </div>
  );
}
