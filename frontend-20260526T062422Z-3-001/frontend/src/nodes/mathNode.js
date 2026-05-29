// mathNode.js

import { useState } from 'react';
import { useStore } from '../store';
import { BaseNode } from './baseNode';

const MATH_INPUTS  = [
  { id: 'a', label: 'a' },
  { id: 'b', label: 'b' },
];
const MATH_OUTPUTS = [{ id: 'result', label: 'result' }];

const OPERATIONS = [
  { label: '+',   value: 'add'      },
  { label: '−',   value: 'subtract' },
  { label: '×',   value: 'multiply' },
  { label: '÷',   value: 'divide'   },
  { label: 'mod', value: 'mod'      },
  { label: 'pow', value: 'pow'      },
];

export const MathNode = ({ id, data, selected }) => {
  const updateNodeField = useStore((s) => s.updateNodeField);
  const [op, setOp] = useState(data?.operation || 'add');

  return (
    <BaseNode
      id={id}
      title="Math"
      className="math-node"
      selected={selected}
      inputs={MATH_INPUTS}
      outputs={MATH_OUTPUTS}
    >
      <div className="node-field">
        <label>Operation</label>
        <select
          className="nodrag"
          value={op}
          onChange={(e) => {
            setOp(e.target.value);
            updateNodeField(id, 'operation', e.target.value);
          }}
        >
          {OPERATIONS.map(({ label, value }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>
    </BaseNode>
  );
};
