// mergeNode.js

import { useState, useMemo, useEffect } from 'react';
import { useUpdateNodeInternals } from 'reactflow';
import { useStore } from '../store';
import { BaseNode } from './baseNode';

const MERGE_OUTPUTS = [{ id: 'merged', label: 'merged' }];

export const MergeNode = ({ id, data, selected }) => {
  const updateNodeField     = useStore((s) => s.updateNodeField);
  const updateNodeInternals = useUpdateNodeInternals();

  const [inputCount, setInputCount] = useState(data?.inputCount ?? 2);

  const inputs = useMemo(
    () =>
      Array.from({ length: inputCount }, (_, i) => ({
        id:    `in${i + 1}`,
        label: `in ${i + 1}`,
      })),
    [inputCount]
  );

  useEffect(() => {
    updateNodeInternals(id);
  }, [inputCount, id, updateNodeInternals]);

  return (
    <BaseNode
      id={id}
      title="Merge"
      className="merge-node"
      selected={selected}
      inputs={inputs}
      outputs={MERGE_OUTPUTS}
    >
      <div className="node-field">
        <label>Inputs</label>
        <select
          className="nodrag"
          value={inputCount}
          onChange={(e) => {
            const count = Number(e.target.value);
            setInputCount(count);
            updateNodeField(id, 'inputCount', count);
          }}
        >
          {[2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
      </div>
    </BaseNode>
  );
};
