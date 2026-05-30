// submit.js
//
// Submits the current pipeline to the FastAPI backend.
// Per spec: fires window.alert on success AND renders an inline result bar.
// Error state renders below the button — never blocks the happy path UI.

import { useState } from 'react';
import { useStore } from './store';
import { shallow } from 'zustand/shallow';

const API_BASE = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';

const selector = (state) => ({ nodes: state.nodes, edges: state.edges });

export const SubmitButton = () => {
  const { nodes, edges } = useStore(selector, shallow);
  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(`${API_BASE}/pipelines/parse`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nodes, edges }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Server error ${res.status}: ${text}`);
      }

      const data = await res.json();
      setResult(data);

      // Per spec: fire alert in addition to the inline result bar
      window.alert(
        `Pipeline Analysis\n\n` +
        `Nodes : ${data.num_nodes}\n` +
        `Edges : ${data.num_edges}\n` +
        `Is DAG: ${data.is_dag ? 'Yes ✓' : 'No ✗'}`
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="submit-area">
      <button className="submit-btn" onClick={handleSubmit} disabled={loading}>
        {loading ? 'Analyzing…' : 'Submit Pipeline'}
      </button>

      {result && (
        <div className="pipeline-result">
          <span>Nodes: <strong>{result.num_nodes}</strong></span>
          <span>Edges: <strong>{result.num_edges}</strong></span>
          <span>
            Is DAG:{' '}
            <strong className={result.is_dag ? 'result-dag-yes' : 'result-dag-no'}>
              {result.is_dag ? 'Yes' : 'No'}
            </strong>
          </span>
        </div>
      )}

      {error && <p className="submit-error">{error}</p>}
    </div>
  );
};

