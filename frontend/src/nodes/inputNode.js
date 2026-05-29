// inputNode.js

import { useState } from 'react';
import { useStore } from '../store';
import { BaseNode } from './baseNode';

const OUTPUT_HANDLES = [{ id: 'value', label: 'value' }];

export const InputNode = ({ id, data, selected }) => {
  const updateNodeField = useStore((s) => s.updateNodeField);

  const [name, setName] = useState(
    data?.inputName || id.replace('customInput-', 'input_')
  );
  const [inputType, setInputType] = useState(data?.inputType || 'Text');

  return (
    <BaseNode id={id} title="Input" className="input-node" selected={selected} outputs={OUTPUT_HANDLES}>
      <div className="node-field">
        <label>Name</label>
        <input
          className="nodrag"
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            updateNodeField(id, 'inputName', e.target.value);
          }}
        />
      </div>
      <div className="node-field">
        <label>Type</label>
        <select
          className="nodrag"
          value={inputType}
          onChange={(e) => {
            setInputType(e.target.value);
            updateNodeField(id, 'inputType', e.target.value);
          }}
        >
          <option value="Text">Text</option>
          <option value="File">File</option>
        </select>
      </div>
    </BaseNode>
  );
};
