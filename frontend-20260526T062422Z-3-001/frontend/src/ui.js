// ui.js

import { useState, useRef, useCallback } from 'react';
import ReactFlow, { Controls, Background, MiniMap } from 'reactflow';
import { useStore } from './store';
import { shallow } from 'zustand/shallow';
import { InputNode }     from './nodes/inputNode';
import { LLMNode }       from './nodes/llmNode';
import { OutputNode }    from './nodes/outputNode';
import { TextNode }      from './nodes/textNode';
import { NoteNode }      from './nodes/noteNode';
import { ConditionNode } from './nodes/conditionNode';
import { APICallNode }   from './nodes/apiCallNode';
import { MathNode }      from './nodes/mathNode';
import { MergeNode }     from './nodes/mergeNode';

import 'reactflow/dist/style.css';

// Defined outside the component so ReactFlow never sees a new object reference.
const nodeTypes = {
  customInput:  InputNode,
  llm:          LLMNode,
  customOutput: OutputNode,
  text:         TextNode,
  note:         NoteNode,
  condition:    ConditionNode,
  apiCall:      APICallNode,
  math:         MathNode,
  merge:        MergeNode,
};

// Drives the MiniMap accent colors — keep in sync with CSS token names.
const MINIMAP_COLORS = {
  customInput:  '#818cf8',
  llm:          '#34d399',
  customOutput: '#fb923c',
  text:         '#38bdf8',
  note:         '#f59e0b',
  condition:    '#a855f7',
  apiCall:      '#ec4899',
  math:         '#14b8a6',
  merge:        '#f43f5e',
};

// Initial width per node type so NodeResizer has a concrete size to start from.
// Without this, the resizer has no reference dimension and can't resize correctly.
const NODE_DEFAULT_WIDTH = {
  customInput:  240,
  llm:          240,
  customOutput: 240,
  text:         280,
  note:         280,
  condition:    240,
  apiCall:      260,
  math:         240,
  merge:        240,
};

const proOptions = { hideAttribution: true };

const selector = (state) => ({
  nodes:         state.nodes,
  edges:         state.edges,
  getNodeID:     state.getNodeID,
  addNode:       state.addNode,
  onNodesChange: state.onNodesChange,
  onEdgesChange: state.onEdgesChange,
  onConnect:     state.onConnect,
});

export const PipelineUI = () => {
  const reactFlowWrapper = useRef(null);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);

  const { nodes, edges, getNodeID, addNode, onNodesChange, onEdgesChange, onConnect } =
    useStore(selector, shallow);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();

      const bounds = reactFlowWrapper.current?.getBoundingClientRect();
      if (!bounds) return;

      const raw = event.dataTransfer.getData('application/reactflow');
      if (!raw) return;

      const { nodeType: type } = JSON.parse(raw);
      if (!type) return;

      const position = reactFlowInstance.project({
        x: event.clientX - bounds.left,
        y: event.clientY - bounds.top,
      });

      const nodeID = getNodeID(type);
      addNode({
        id:       nodeID,
        type,
        position,
        data:     { id: nodeID, nodeType: type },
        // Setting an explicit width gives NodeResizer a concrete starting size.
        // Without this, drag-to-resize has no reference and behaves unexpectedly.
        style:    { width: NODE_DEFAULT_WIDTH[type] ?? 240 },
      });
    },
    [reactFlowInstance, getNodeID, addNode]
  );

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  return (
    <div ref={reactFlowWrapper} className="canvas-wrapper">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onInit={setReactFlowInstance}
        nodeTypes={nodeTypes}
        proOptions={proOptions}
        connectionLineType="smoothstep"
        selectNodesOnDrag={false}
        nodesFocusable={false}
        preventScrolling={false}
        fitView
      >
        <Background color="#1e3a5f" gap={20} size={1} />
        <Controls />
        <MiniMap
          nodeColor={(node) => MINIMAP_COLORS[node.type] ?? '#64748b'}
          style={{ background: '#1e293b', border: '1px solid #334155' }}
        />
      </ReactFlow>
    </div>
  );
};
