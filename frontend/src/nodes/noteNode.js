// noteNode.js

import { useState } from 'react';
import { useStore } from '../store';
import { BaseNode } from './baseNode';

export const NoteNode = ({ id, data, selected }) => {
  const updateNodeField = useStore((s) => s.updateNodeField);
  const [content, setContent] = useState(data?.content || '');

  return (
    <BaseNode id={id} title="Note" className="note-node" selected={selected}>
      <div className="textarea-sizer nodrag" data-value={content}>
        <textarea
          className="node-textarea note-textarea nodrag"
          value={content}
          placeholder="Add a note…"
          onChange={(e) => {
            setContent(e.target.value);
            updateNodeField(id, 'content', e.target.value);
          }}
        />
      </div>
    </BaseNode>
  );
};
