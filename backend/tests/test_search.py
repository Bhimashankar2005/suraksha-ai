import pytest
from backend.app.core.database import SessionLocal
from backend.app.api.endpoints.search import unified_search

@pytest.fixture(scope="module")
def db_session():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def test_unified_search_basic(db_session):
    """Verify that unified search returns a valid response with query and result lists."""
    response = unified_search(q="phishing", section="ALL", limit=30, db=db_session, current_user=None)
    assert response.query == "phishing"
    assert response.total_count >= 0
    assert isinstance(response.results, list)

def test_unified_search_section_filter(db_session):
    """Verify section filtering works for ACADEMY."""
    response = unified_search(q="cyber", section="ACADEMY", limit=30, db=db_session, current_user=None)
    assert response.section == "ACADEMY"
    for item in response.results:
        assert item.section == "ACADEMY"

def test_unified_search_scans_filter(db_session):
    """Verify section filtering works for SCANS."""
    response = unified_search(q="urgent", section="SCANS", limit=30, db=db_session, current_user=None)
    assert response.section == "SCANS"
    for item in response.results:
        assert item.section == "SCANS"
