// outputNode.js

import { useState } from 'react';
import { useStore } from '../store';
import { BaseNode } from './baseNode';

const INPUT_HANDLES = [{ id: 'value', label: 'value' }];

export const OutputNode = ({ id, data, selected }) => {
  const updateNodeField = useStore((s) => s.updateNodeField);

  const [name, setName] = useState(
    data?.outputName || id.replace('customOutput-', 'output_')
  );
  const [outputType, setOutputType] = useState(data?.outputType || 'Text');

  return (
    <BaseNode id={id} title="Output" className="output-node" selected={selected} inputs={INPUT_HANDLES}>
      <div className="node-field">
        <label>Name</label>
        <input
          className="nodrag"
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            updateNodeField(id, 'outputName', e.target.value);
          }}
        />
      </div>
      <div className="node-field">
        <label>Type</label>
        <select
          className="nodrag"
          value={outputType}
          onChange={(e) => {
            setOutputType(e.target.value);
            updateNodeField(id, 'outputType', e.target.value);
          }}
        >
          <option value="Text">Text</option>
          <option value="Image">Image</option>
        </select>
      </div>
    </BaseNode>
  );
};
