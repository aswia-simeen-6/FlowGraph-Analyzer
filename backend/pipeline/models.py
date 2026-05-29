# pipeline/models.py
#
# Pydantic v2 models for the /pipelines/parse endpoint.
# model_config(extra='ignore') lets us accept whatever ReactFlow serialises
# without blowing up on unknown keys ReactFlow may add in future versions.

from typing import Any, Dict, List, Optional

from pydantic import BaseModel, ConfigDict


class Node(BaseModel):
    model_config = ConfigDict(extra='ignore')

    id:       str
    type:     str
    position: Dict[str, float]
    data:     Dict[str, Any]


class Edge(BaseModel):
    model_config = ConfigDict(extra='ignore')

    id:           str
    source:       str
    target:       str
    sourceHandle: Optional[str] = None
    targetHandle: Optional[str] = None


class PipelineRequest(BaseModel):
    model_config = ConfigDict(extra='ignore')

    nodes: List[Node]
    edges: List[Edge]


class PipelineResponse(BaseModel):
    num_nodes: int
    num_edges: int
    is_dag:    bool

