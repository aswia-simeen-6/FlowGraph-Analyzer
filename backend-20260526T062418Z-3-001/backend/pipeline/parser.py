# pipeline/parser.py
#
# Kahn's algorithm for DAG detection — O(V + E).
# Edges that reference unknown node IDs are silently skipped so the parser
# remains tolerant of in-progress pipelines where nodes were deleted after
# edges were drawn.

from collections import deque
from typing import Dict, List

from .models import Edge, Node, PipelineRequest, PipelineResponse


def _is_dag(nodes: List[Node], edges: List[Edge]) -> bool:
    """Return True iff the directed graph formed by nodes/edges is acyclic."""
    node_ids: set[str] = {n.id for n in nodes}

    adj:       Dict[str, List[str]] = {nid: [] for nid in node_ids}
    in_degree: Dict[str, int]       = {nid: 0  for nid in node_ids}

    for edge in edges:
        src, tgt = edge.source, edge.target
        # Skip dangling edges referencing deleted / unknown nodes
        if src not in node_ids or tgt not in node_ids:
            continue
        adj[src].append(tgt)
        in_degree[tgt] += 1

    queue: deque[str] = deque(
        nid for nid, deg in in_degree.items() if deg == 0
    )
    processed = 0

    while queue:
        nid = queue.popleft()
        processed += 1
        for neighbor in adj[nid]:
            in_degree[neighbor] -= 1
            if in_degree[neighbor] == 0:
                queue.append(neighbor)

    return processed == len(node_ids)


def parse_pipeline(pipeline: PipelineRequest) -> PipelineResponse:
    return PipelineResponse(
        num_nodes=len(pipeline.nodes),
        num_edges=len(pipeline.edges),
        is_dag=_is_dag(pipeline.nodes, pipeline.edges),
    )

