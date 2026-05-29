// toolbar.js

import { DraggableNode } from './draggableNode';

// Node palette definition — add new node types here only.
const NODE_PALETTE = [
  { type: 'customInput',  label: 'Input'     },
  { type: 'llm',          label: 'LLM'       },
  { type: 'customOutput', label: 'Output'    },
  { type: 'text',         label: 'Text'      },
  { type: 'note',         label: 'Note'      },
  { type: 'condition',    label: 'Condition' },
  { type: 'apiCall',      label: 'API Call'  },
  { type: 'math',         label: 'Math'      },
  { type: 'merge',        label: 'Merge'     },
];

export const PipelineToolbar = () => (
  <div className="toolbar">
    <span className="toolbar-label">Nodes</span>
    {NODE_PALETTE.map(({ type, label }) => (
      <DraggableNode key={type} type={type} label={label} />
    ))}
  </div>
);

