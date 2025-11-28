import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function ResponsesList() {
  const [formId, setFormId] = useState('');
  const [responses, setResponses] = useState([]);

  const fetchResponses = async () => {
    if (!formId) return;
    try {
      const res = await axios.get(`https://bustbrainbackend.onrender.com/api/forms/${formId}/responses`);
      setResponses(res.data);
    } catch (err) {
      console.error(err);
      alert('Failed to fetch responses');
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-2">Responses</h2>
      <input type="text" placeholder="Enter Form ID" value={formId} onChange={e => setFormId(e.target.value)} className="border p-1 mb-2"/>
      <button onClick={fetchResponses} className="bg-black text-white px-4 py-2 mb-2 rounded ml-2">Fetch Responses</button>

      {responses.map(r => (
        <div key={r._id} className="border p-2 mb-2">
          <div>ID: {r._id}</div>
          <div>Created: {new Date(r.createdAt).toLocaleString()}</div>
          <div>Answers: <pre>{JSON.stringify(r.answers, null, 2)}</pre></div>
        </div>
      ))}
    </div>
  );
}
