// textNode.js
//
// Auto-resize in BOTH axes: the CSS grid trick (::after mirrors content) handles
// all sizing without any JS measurement. Height and width grow as the user types.
//
// Variable handles: {{varName}} tokens in the text generate target handles via
// BaseNode's declarative `inputs` prop. updateNodeInternals is called after each
// variable-set change so ReactFlow repositions connected edges immediately.

import { useState, useEffect, useMemo } from 'react';
import { useUpdateNodeInternals } from 'reactflow';
import { useStore } from '../store';
import { BaseNode } from './baseNode';

// Matches {{variableName}} — first char must be letter or underscore (not a digit)
const VARIABLE_RE = /\{\{([a-zA-Z_][a-zA-Z0-9_]*)\}\}/g;

/**
 * Extract unique variable names in order of first appearance.
 * Resets lastIndex before each call so the stateful regex is safe to call
 * multiple times on different strings.
 */
const extractVariables = (text) => {
  const seen = new Set();
  const vars = [];
  VARIABLE_RE.lastIndex = 0;
  let match;
  while ((match = VARIABLE_RE.exec(text)) !== null) {
    if (!seen.has(match[1])) {
      seen.add(match[1]);
      vars.push(match[1]);
    }
  }
  return vars;
};

const OUTPUT_HANDLES = [{ id: 'output', label: 'output' }];

export const TextNode = ({ id, data, selected }) => {
  const updateNodeField     = useStore((s) => s.updateNodeField);
  const updateNodeInternals = useUpdateNodeInternals();

  const [text, setText] = useState(data?.text || '{{input}}');

  const variables = useMemo(() => extractVariables(text), [text]);

  useEffect(() => {
    updateNodeInternals(id);
  }, [variables.length, id, updateNodeInternals]);

  const handleChange = (e) => {
    setText(e.target.value);
    updateNodeField(id, 'text', e.target.value);
  };

  const inputHandles = variables.map((v) => ({ id: v, label: v }));

  return (
    <BaseNode
      id={id}
      title="Text"
      className="text-node"
      selected={selected}
      inputs={inputHandles}
      outputs={OUTPUT_HANDLES}
    >
      <div className="textarea-sizer nodrag" data-value={text}>
        <textarea
          className="node-textarea nodrag"
          value={text}
          onChange={handleChange}
          placeholder="Type text or use {{variable}} syntax…"
        />
      </div>
    </BaseNode>
  );
};
