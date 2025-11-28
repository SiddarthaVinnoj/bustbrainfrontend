import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { shouldShowQuestion } from '../utils/conditionalLogic';

export default function FormViewer() {
  const { formId } = useParams();
  const [form, setForm] = useState(null);
  const [answers, setAnswers] = useState({});

  useEffect(() => {
    axios.get(`https://bustbrainbackend.onrender.com/api/forms/${formId}`)
      .then(res => setForm(res.data))
      .catch(err => console.error(err));
  }, [formId]);

  const handleChange = (key, value) => {
    setAnswers({ ...answers, [key]: value });
  };

  const handleSubmit = async () => {
    try {
      await axios.post(`https://bustbrainbackend.onrender.com/api/forms/${formId}/responses`, { answers });
      alert('Response submitted!');
      setAnswers({});
    } catch (err) {
      console.error(err);
      alert('Failed to submit response');
    }
  };

  if (!form) return <div>Loading...</div>;

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-2">{form.title || 'Fill Form'}</h2>
      {form.questions.map(q => {
        if (!shouldShowQuestion(q.conditionalRules, answers)) return null;
        return (
          <div key={q.questionKey} className="mb-2">
            <label className="block mb-1">{q.label}{q.required && '*'}</label>
            <input
              type="text"
              value={answers[q.questionKey] || ''}
              onChange={e => handleChange(q.questionKey, e.target.value)}
              className="border p-1 w-full"
            />
          </div>
        );
      })}
      <button onClick={handleSubmit} className="bg-black text-white px-4 py-2 mt-2 rounded">Submit</button>
    </div>
  );
}
