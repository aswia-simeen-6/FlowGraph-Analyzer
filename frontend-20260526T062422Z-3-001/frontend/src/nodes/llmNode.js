// llmNode.js

import { BaseNode } from './baseNode';

const LLM_INPUTS  = [
  { id: 'system', label: 'system' },
  { id: 'prompt', label: 'prompt' },
];
const LLM_OUTPUTS = [{ id: 'response', label: 'response' }];

export const LLMNode = ({ id, selected }) => (
  <BaseNode
    id={id}
    title="LLM"
    className="llm-node"
    selected={selected}
    inputs={LLM_INPUTS}
    outputs={LLM_OUTPUTS}
  />
);
