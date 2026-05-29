// apiCallNode.js

import { useState } from 'react';
import { useStore } from '../store';
import { BaseNode } from './baseNode';

const API_INPUTS  = [{ id: 'body',     label: 'body'     }];
const API_OUTPUTS = [{ id: 'response', label: 'response' }];

const HTTP_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

export const APICallNode = ({ id, data, selected }) => {
  const updateNodeField = useStore((s) => s.updateNodeField);
  const [url,    setUrl]    = useState(data?.url    || '');
  const [method, setMethod] = useState(data?.method || 'GET');

  return (
    <BaseNode
      id={id}
      title="API Call"
      className="api-node"
      selected={selected}
      inputs={API_INPUTS}
      outputs={API_OUTPUTS}
    >
      <div className="node-field">
        <label>Method</label>
        <select
          className="nodrag"
          value={method}
          onChange={(e) => {
            setMethod(e.target.value);
            updateNodeField(id, 'method', e.target.value);
          }}
        >
          {HTTP_METHODS.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </div>
      <div className="node-field">
        <label>URL</label>
        <input
          className="nodrag"
          type="text"
          value={url}
          placeholder="https://api.example.com/…"
          onChange={(e) => {
            setUrl(e.target.value);
            updateNodeField(id, 'url', e.target.value);
          }}
        />
      </div>
    </BaseNode>
  );
};
