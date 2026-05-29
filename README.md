# VectorShift Pipeline Builder

A browser-based visual pipeline editor. Drag nodes onto a canvas, connect them, and submit the graph to a FastAPI backend that validates it as a directed acyclic graph (DAG).

---

## Tech Stack

| Layer      | Technology          | Version  |
|------------|---------------------|----------|
| UI         | React               | 18       |
| Graph      | ReactFlow           | 11       |
| State      | Zustand             | 4        |
| Styling    | Plain CSS (tokens)  | —        |
| API server | FastAPI             | ≥ 0.110  |
| Runtime    | Python              | ≥ 3.11   |
| Validation | Pydantic            | v2       |
| ASGI       | Uvicorn             | ≥ 0.27   |

---

## Folder Structure

```
VectorShift/
├── backend/
│   ├── main.py                 # FastAPI app, CORS, error handlers
│   ├── requirements.txt
│   └── pipeline/
│       ├── __init__.py
│       ├── models.py           # Pydantic v2 request/response models
│       └── parser.py           # Kahn's algorithm DAG check
└── frontend/
    ├── package.json
    └── src/
        ├── App.js              # Root layout (Toolbar → Canvas → Submit)
        ├── draggableNode.js    # Drag-source tile for the toolbar palette
        ├── index.css           # Design tokens + all component styles
        ├── index.js            # React root
        ├── store.js            # Zustand store (nodes, edges, helpers)
        ├── submit.js           # Submit bar — POST to /pipelines/parse
        ├── toolbar.js          # NODE_PALETTE drives toolbar & nodeTypes map
        ├── ui.js               # ReactFlow canvas + MINIMAP_COLORS map
        └── nodes/
            ├── baseNode.js     # Shared chrome: header, port rows, handles
            ├── inputNode.js
            ├── outputNode.js
            ├── llmNode.js
            ├── textNode.js     # Auto-resize textarea, {{variable}} handles
            ├── noteNode.js     # Annotation sticky-note (no handles)
            ├── conditionNode.js
            ├── apiCallNode.js
            ├── mathNode.js
            └── mergeNode.js
```

---

## Prerequisites

| Tool    | Minimum version | Check              |
|---------|-----------------|--------------------|
| Node.js | 18              | `node -v`          |
| npm     | 9               | `npm -v`           |
| Python  | 3.11            | `python --version` |
| pip     | 23              | `pip --version`    |

---

## Setup

### Backend

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate
# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

The API is now at `http://localhost:8000`.
Interactive docs: `http://localhost:8000/docs`.

### Frontend

```bash
cd frontend
npm install
npm start
```

Opens `http://localhost:3000` in your browser.

Both servers must be running simultaneously. The frontend hard-codes `http://localhost:8000` as the API base; change `API_BASE` in `submit.js` if you deploy to a different host.

---

## How to Add a New Node Type

Three steps, no boilerplate hunting:

**Step 1 — Create the node file** (`src/nodes/yourNode.js`)

```js
import { useState } from 'react';
import { useStore } from '../store';
import { BaseNode } from './baseNode';

// Declare handle configs outside the component — stable references, no churn.
const INPUTS  = [{ id: 'in',  label: 'in'  }];
const OUTPUTS = [{ id: 'out', label: 'out' }];

export const YourNode = ({ id, data }) => {
  const updateNodeField = useStore((s) => s.updateNodeField);
  const [value, setValue] = useState(data?.value || '');

  return (
    <BaseNode id={id} title="Your Node" className="your-node" inputs={INPUTS} outputs={OUTPUTS}>
      <div className="node-field">
        <label>Value</label>
        <input
          className="nodrag"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            updateNodeField(id, 'value', e.target.value);
          }}
        />
      </div>
    </BaseNode>
  );
};
```

**Step 2 — Register it in `src/ui.js`**

```js
import { YourNode } from './nodes/yourNode';

const nodeTypes = {
  // ...existing types
  yourNode: YourNode,
};

const MINIMAP_COLORS = {
  // ...existing entries
  yourNode: '#your-hex-color',
};
```

**Step 3 — Add it to the toolbar palette in `src/toolbar.js`**

```js
const NODE_PALETTE = [
  // ...existing entries
  { type: 'yourNode', label: 'Your Node' },
];
```

Add CSS tokens in `index.css` following the per-type pattern:

```css
:root { --color-your-node: #your-color; }

.draggable-node.yourNode                    { background: var(--color-your-node); color: #fff; }
.node-wrapper.your-node .node-header        { background: var(--color-your-node); }
.node-wrapper.your-node .react-flow__handle { background: var(--color-your-node); }
```

---

## API Reference

### `GET /`

Health check — useful for load-balancer probes.

```json
{ "status": "ok" }
```

### `POST /pipelines/parse`

Accepts a ReactFlow graph and returns structural metadata.

**Request body**

```json
{
  "nodes": [
    {
      "id": "customInput-1",
      "type": "customInput",
      "position": { "x": 100, "y": 200 },
      "data": {}
    }
  ],
  "edges": [
    { "id": "e1", "source": "customInput-1", "target": "llm-1" }
  ]
}
```

**Response `200`**

```json
{ "num_nodes": 2, "num_edges": 1, "is_dag": true }
```

**Error responses**

| Status | Meaning                                      |
|--------|----------------------------------------------|
| 422    | Request body failed Pydantic validation      |
| 500    | Unexpected server error (check server logs)  |

---

## Node Types

| Node          | Left handles (target)        | Right handles (source) |
|---------------|------------------------------|------------------------|
| **Input**     | —                            | `value`                |
| **Output**    | `value`                      | —                      |
| **LLM**       | `system`, `prompt`           | `response`             |
| **Text**      | one per `{{variable}}` token | `output`               |
| **Note**      | —                            | —                      |
| **Condition** | `condition`                  | `true`, `false`        |
| **API Call**  | `body`                       | `response`             |
| **Math**      | `a`, `b`                     | `result`               |
| **Merge**     | `in 1` … `in N` (2–5)       | `merged`               |

---

## Design Decisions

**BaseNode port-row layout** — handles are positioned at absolute pixel offsets calculated from three constants (`HEADER_H`, `PORT_PAD`, `PORT_ROW_H`) that are mirrored by CSS variables of the same name. Change the token in one place and both the visual rows and the handle positions update together.

**Textarea auto-resize** — uses the CSS `display: inline-grid` / `::after` trick instead of polling `scrollHeight` in a JS effect. The `::after` pseudo-element mirrors `data-value` in the same grid cell as the textarea, expanding the container in both width and height with no JavaScript measurement at all.

**`nodeTypes` outside the component** — ReactFlow uses referential equality to decide whether to remount nodes. Defining `nodeTypes` inside a component creates a new object on every render. Both `nodeTypes` and `MINIMAP_COLORS` are module-level constants for this reason.

**Pydantic `extra='ignore'`** — ReactFlow emits internal keys (`selected`, `dragging`, etc.) into each node/edge object. Strict models would 422 on those. `extra='ignore'` future-proofs the API against ReactFlow version bumps.

---

## Known Limitations

- **No persistence** — canvas state lives in Zustand memory and is lost on page refresh. Serializing to `localStorage` in `store.js` is the straightforward fix.
- **Note nodes appear in the DAG count** — NoteNode has no handles but is still counted in `num_nodes`. Filter `type !== 'note'` in `submit.js` before the POST, or inside `parse_pipeline`, if you want annotations excluded.
- **MiniMap colors duplicated** — `MINIMAP_COLORS` in `ui.js` must stay in sync with CSS token values. A shared JS constants file (imported by both) would eliminate the duplication.
- **Single-origin CORS** — `main.py` allows only `http://localhost:3000`. Update `allow_origins` before any deployment.
- **No authentication** — the `/pipelines/parse` endpoint is unauthenticated. Add an API-key or JWT check before exposing it on a public host.

