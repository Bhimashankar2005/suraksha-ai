from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from typing import Optional, List

from backend.app.core.database import get_db
from backend.app.api.deps import get_current_user_optional
from backend.app.models.user import User
from backend.app.models.scans import ScamScan, UrlScan, ImageScan, DeepfakeScan
from backend.app.models.evidence import EvidenceFile, IncidentReport
from backend.app.models.reports import Report, Threat
from backend.app.models.safety_education import Course, Lesson
from backend.app.schemas.search import SearchResponse, SearchResultItem

router = APIRouter()

@router.get("", response_model=SearchResponse)
def unified_search(
    q: str = Query(..., min_length=1, max_length=100, description="Search query string"),
    section: Optional[str] = Query("ALL", description="Filter by section: ALL, SCANS, EVIDENCE, COMMUNITY, ACADEMY"),
    limit: int = Query(30, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional)
):
    """
    Unified search across scans, evidence vault, community threat reports, and educational courses.
    Returns categorized search results with deep navigation links.
    """
    query_str = q.strip()
    term = f"%{query_str.lower()}%"
    results: List[SearchResultItem] = []

    # 1. SCANS (User's scans if authenticated, or public threat samples)
    if section in ["ALL", "SCANS"]:
        if current_user:
            # User Scam Scans
            scams = db.query(ScamScan).filter(
                ScamScan.user_id == current_user.id,
                func.lower(ScamScan.content_snippet).contains(query_str.lower())
            ).limit(limit).all()
            for s in scams:
                results.append(SearchResultItem(
                    id=s.id,
                    title=f"Scam Message: {s.scam_category}",
                    snippet=s.content_snippet[:120] + ("..." if len(s.content_snippet) > 120 else ""),
                    category="SCAM_SCAN",
                    section="SCANS",
                    url="/scam-detection",
                    created_at=s.created_at,
                    risk_score=s.risk_score,
                    badge=s.risk_level
                ))

            # User URL Scans
            urls = db.query(UrlScan).filter(
                UrlScan.user_id == current_user.id,
                or_(
                    func.lower(UrlScan.url).contains(query_str.lower()),
                    func.lower(UrlScan.domain).contains(query_str.lower())
                )
            ).limit(limit).all()
            for u in urls:
                results.append(SearchResultItem(
                    id=u.id,
                    title=f"URL Scan: {u.domain}",
                    snippet=u.url[:120],
                    category="URL_SCAN",
                    section="SCANS",
                    url="/url-scanner",
                    created_at=u.created_at,
                    risk_score=u.risk_score,
                    badge=u.risk_level
                ))

            # User Image Scans
            images = db.query(ImageScan).filter(
                ImageScan.user_id == current_user.id,
                or_(
                    func.lower(ImageScan.file_name).contains(query_str.lower()),
                    func.lower(ImageScan.extracted_text).contains(query_str.lower())
                )
            ).limit(limit).all()
            for img in images:
                results.append(SearchResultItem(
                    id=img.id,
                    title=f"Screenshot: {img.file_name}",
                    snippet=(img.extracted_text or "")[:120],
                    category="IMAGE_SCAN",
                    section="SCANS",
                    url="/screenshot-scanner",
                    created_at=img.created_at,
                    risk_score=img.risk_score,
                    badge=img.risk_level
                ))

    # 2. EVIDENCE VAULT (User's Evidence Files & Dossiers)
    if section in ["ALL", "EVIDENCE"] and current_user:
        ev_files = db.query(EvidenceFile).filter(
            EvidenceFile.user_id == current_user.id,
            or_(
                func.lower(EvidenceFile.original_name).contains(query_str.lower()),
                func.lower(EvidenceFile.description).contains(query_str.lower()),
                func.lower(EvidenceFile.file_code).contains(query_str.lower())
            )
        ).limit(limit).all()
        for ev in ev_files:
            results.append(SearchResultItem(
                id=ev.id,
                title=f"Evidence: {ev.original_name} ({ev.file_code})",
                snippet=ev.description or f"Category: {ev.incident_category}",
                category="EVIDENCE_FILE",
                section="EVIDENCE",
                url="/evidence-vault",
                created_at=ev.created_at,
                badge=ev.incident_category
            ))

        dossiers = db.query(IncidentReport).filter(
            IncidentReport.user_id == current_user.id,
            or_(
                func.lower(IncidentReport.incident_title).contains(query_str.lower()),
                func.lower(IncidentReport.timeline_summary).contains(query_str.lower())
            )
        ).limit(limit).all()
        for d in dossiers:
            results.append(SearchResultItem(
                id=d.id,
                title=f"Dossier: {d.incident_title}",
                snippet=d.timeline_summary[:120],
                category="INCIDENT_DOSSIER",
                section="EVIDENCE",
                url="/evidence-vault",
                created_at=d.created_at,
                badge=d.category
            ))

    # 3. COMMUNITY THREAT REPORTS & VERIFIED ALERTS
    if section in ["ALL", "COMMUNITY"]:
        threats = db.query(Threat).filter(
            Threat.is_active == True,
            or_(
                func.lower(Threat.indicator_value).contains(query_str.lower()),
                func.lower(Threat.description).contains(query_str.lower())
            )
        ).limit(limit).all()
        for t in threats:
            results.append(SearchResultItem(
                id=t.id,
                title=f"Threat Indicator: {t.indicator_value}",
                snippet=t.description[:120],
                category="COMMUNITY_THREAT",
                section="COMMUNITY",
                url="/community-reports",
                created_at=t.created_at,
                badge=f"{t.threat_level} RISK"
            ))

        reports = db.query(Report).filter(
            or_(
                func.lower(Report.report_code).contains(query_str.lower()),
                func.lower(Report.target_value).contains(query_str.lower()),
                func.lower(Report.description).contains(query_str.lower())
            )
        ).limit(limit).all()
        for r in reports:
            results.append(SearchResultItem(
                id=r.id,
                title=f"Report {r.report_code}: {r.threat_type}",
                snippet=r.description[:120],
                category="CITIZEN_REPORT",
                section="COMMUNITY",
                url=f"/community-reports?code={r.report_code}",
                created_at=r.created_at,
                badge=r.status
            ))

    # 4. CYBER ACADEMY (Courses & Lessons)
    if section in ["ALL", "ACADEMY"]:
        courses = db.query(Course).filter(
            or_(
                func.lower(Course.title).contains(query_str.lower()),
                func.lower(Course.description).contains(query_str.lower())
            )
        ).limit(limit).all()
        for c in courses:
            results.append(SearchResultItem(
                id=c.id,
                title=f"Course: {c.title}",
                snippet=c.description[:120],
                category="ACADEMY_COURSE",
                section="ACADEMY",
                url="/cyber-awareness",
                badge=c.target_audience
            ))

        lessons = db.query(Lesson).filter(
            or_(
                func.lower(Lesson.title).contains(query_str.lower()),
                func.lower(Lesson.content).contains(query_str.lower())
            )
        ).limit(limit).all()
        for l in lessons:
            results.append(SearchResultItem(
                id=l.id,
                title=f"Lesson: {l.title}",
                snippet=l.content[:120],
                category="ACADEMY_LESSON",
                section="ACADEMY",
                url="/cyber-awareness"
            ))

    return SearchResponse(
        query=query_str,
        section=section,
        total_count=len(results),
        results=results[:limit]
    )
