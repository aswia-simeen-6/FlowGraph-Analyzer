// baseNode.js
//
// Single-source-of-truth for node chrome: header, port rows, handles.
// All concrete nodes compose from this — they own their body content only.
//
// Port-row layout contract (must stay in sync with CSS tokens):
//   --node-header-h : 32px
//   --port-pad-v    : 8px
//   --port-row-h    : 28px
//
// Handle top for row i  =  HEADER_H + PORT_PAD + i * PORT_ROW_H + PORT_ROW_H / 2
//                       =  54 + i * 28  (px from node top edge)

import { Handle, Position, NodeResizer } from 'reactflow';

const HEADER_H   = 32;  // px — matches --node-header-h
const PORT_PAD   = 8;   // px — matches --port-pad-v
const PORT_ROW_H = 28;  // px — matches --port-row-h

/** Pixel offset from the top of the node for the handle at row `i`. */
const handleTop = (i) => HEADER_H + PORT_PAD + i * PORT_ROW_H + PORT_ROW_H / 2;

const RESIZER_LINE_STYLE   = { borderColor: '#6366f1', borderWidth: 1.5 };
const RESIZER_HANDLE_STYLE = {
  width: 8,
  height: 8,
  backgroundColor: '#6366f1',
  borderColor: '#fff',
  borderWidth: 1.5,
  borderRadius: 2,
};

/**
 * BaseNode — declarative node shell.
 *
 * @param {string}   id        — ReactFlow node id
 * @param {string}   title     — header label
 * @param {string}   className — CSS modifier class (e.g. 'input-node')
 * @param {boolean}  selected  — passed through from ReactFlow; shows resize handles
 * @param {Array}    inputs    — [{ id, label }]  target handles (left side)
 * @param {Array}    outputs   — [{ id, label }]  source handles (right side)
 * @param {ReactNode} children — optional body section rendered below port rows
 */
export const BaseNode = ({
  id,
  title,
  className,
  selected  = false,
  inputs    = [],
  outputs   = [],
  children,
}) => {
  const rowCount = Math.max(inputs.length, outputs.length);

  return (
    <div className={`node-wrapper ${className}`}>
      {/* Resize handles — only visible when the node is selected */}
      <NodeResizer
        isVisible={selected}
        minWidth={210}
        minHeight={80}
        lineStyle={RESIZER_LINE_STYLE}
        handleStyle={RESIZER_HANDLE_STYLE}
      />

      {/* Left-side target handles */}
      {inputs.map((input, i) => (
        <Handle
          key={input.id}
          type="target"
          position={Position.Left}
          id={`${id}-${input.id}`}
          style={{ top: handleTop(i) }}
          title={input.label}
        />
      ))}

      <div className="node-header">{title}</div>

      {/* Port-row section — only rendered when at least one handle exists */}
      {rowCount > 0 && (
        <div className="node-ports">
          {Array.from({ length: rowCount }, (_, i) => (
            <div key={i} className="port-row">
              <span className="port-label port-label--input">
                {inputs[i]?.label ?? ''}
              </span>
              <span className="port-label port-label--output">
                {outputs[i]?.label ?? ''}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Body — children render below the port-row section */}
      {children && <div className="node-body">{children}</div>}

      {/* Right-side source handles */}
      {outputs.map((output, i) => (
        <Handle
          key={output.id}
          type="source"
          position={Position.Right}
          id={`${id}-${output.id}`}
          style={{ top: handleTop(i) }}
          title={output.label}
        />
      ))}
    </div>
  );
};
