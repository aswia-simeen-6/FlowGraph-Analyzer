// conditionNode.js

import { useState } from 'react';
import { useStore } from '../store';
import { BaseNode } from './baseNode';

const CONDITION_INPUTS  = [{ id: 'condition', label: 'condition' }];
const CONDITION_OUTPUTS = [
  { id: 'true',  label: 'true'  },
  { id: 'false', label: 'false' },
];

export const ConditionNode = ({ id, data, selected }) => {
  const updateNodeField = useStore((s) => s.updateNodeField);
  const [expr, setExpr] = useState(data?.expression || '');

  return (
    <BaseNode
      id={id}
      title="Condition"
      className="condition-node"
      selected={selected}
      inputs={CONDITION_INPUTS}
      outputs={CONDITION_OUTPUTS}
    >
      <div className="node-field">
        <label>Expression</label>
        <input
          className="nodrag"
          type="text"
          value={expr}
          placeholder="e.g. value > 0"
          onChange={(e) => {
            setExpr(e.target.value);
            updateNodeField(id, 'expression', e.target.value);
          }}
        />
      </div>
    </BaseNode>
  );
};
