from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class SearchResultItem(BaseModel):
    id: str
    title: str
    snippet: str
    category: str
    section: str  # "SCANS" | "EVIDENCE" | "COMMUNITY" | "ACADEMY"
    url: str
    created_at: Optional[datetime] = None
    risk_score: Optional[int] = None
    badge: Optional[str] = None

class SearchResponse(BaseModel):
    query: str
    section: Optional[str] = "ALL"
    total_count: int
    results: List[SearchResultItem]
