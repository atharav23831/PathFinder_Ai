import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_check_endpoint():
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "PathFinder AI" in data["service"]

def test_careers_list_endpoint():
    response = client.get("/api/v1/careers")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 8
    titles = [c["title"] for c in data]
    assert "AI/ML Engineer" in titles
    assert "Full-Stack Developer" in titles

def test_auth_and_protected_flow():
    # 1. Register a test student
    user_payload = {
        "email": "tester@pathfinder.ai",
        "password": "strongPassword123!",
        "full_name": "Test Student"
    }
    reg_resp = client.post("/api/v1/auth/register", json=user_payload)
    assert reg_resp.status_code in [201, 400] # 400 if already created in earlier run

    # 2. Login
    login_resp = client.post("/api/v1/auth/login", json={
        "email": "tester@pathfinder.ai",
        "password": "strongPassword123!"
    })
    assert login_resp.status_code == 200
    token = login_resp.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # 3. Check /auth/me
    me_resp = client.get("/api/v1/auth/me", headers=headers)
    assert me_resp.status_code == 200
    assert me_resp.json()["email"] == "tester@pathfinder.ai"

    # 4. Check /profiles/me
    profile_resp = client.get("/api/v1/profiles/me", headers=headers)
    assert profile_resp.status_code == 200

    # 5. Check /skill-gaps/me
    gap_resp = client.get("/api/v1/skill-gaps/me", headers=headers)
    assert gap_resp.status_code == 200
    assert "weighted_coverage" in gap_resp.json()

    # 6. Check /recommendations/me
    rec_resp = client.get("/api/v1/recommendations/me", headers=headers)
    assert rec_resp.status_code == 200
    assert "courses" in rec_resp.json()

def test_start_project_persistence_and_isolation():
    # 1. Login user A
    login_a = client.post("/api/v1/auth/login", json={
        "email": "tester@pathfinder.ai",
        "password": "strongPassword123!"
    })
    token_a = login_a.json()["access_token"]
    headers_a = {"Authorization": f"Bearer {token_a}"}

    # 2. Get projects list to pick a project ID
    proj_resp = client.get("/api/v1/projects", headers=headers_a)
    assert proj_resp.status_code == 200
    projects = proj_resp.json()
    assert len(projects) > 0
    test_project = projects[0]
    proj_id = test_project["id"]

    # 3. Start project as User A
    start_resp = client.post(f"/api/v1/projects/{proj_id}/start", headers=headers_a)
    assert start_resp.status_code == 200
    data_a = start_resp.json()
    assert data_a["project_id"] == proj_id
    assert data_a["status"] == "in_progress"
    tracking_id = data_a["id"]

    # 4. Duplicate start call (idempotency check)
    dup_resp = client.post(f"/api/v1/projects/{proj_id}/start", headers=headers_a)
    assert dup_resp.status_code == 200
    assert dup_resp.json()["id"] == tracking_id, "Duplicate start should return existing tracking record without creating a new one"

    # 5. Check /projects/my-tracking returns record
    my_track_resp = client.get("/api/v1/projects/my-tracking", headers=headers_a)
    assert my_track_resp.status_code == 200
    tracking_list = my_track_resp.json()
    matching = [t for t in tracking_list if t["project_id"] == proj_id]
    assert len(matching) == 1
    assert matching[0]["status"] == "in_progress"

    # 6. Verify GET /projects returns project_status="in_progress" for User A
    proj_after = client.get("/api/v1/projects", headers=headers_a)
    matched_proj = next(p for p in proj_after.json() if p["id"] == proj_id)
    assert matched_proj["project_status"] == "in_progress"

    # 7. Check User Isolation: Register & login User B
    client.post("/api/v1/auth/register", json={
        "email": "user_b@pathfinder.ai",
        "password": "strongPassword123!",
        "full_name": "User B"
    })
    login_b = client.post("/api/v1/auth/login", json={
        "email": "user_b@pathfinder.ai",
        "password": "strongPassword123!"
    })
    headers_b = {"Authorization": f"Bearer {login_b.json()['access_token']}"}

    proj_b = client.get("/api/v1/projects", headers=headers_b)
    matched_proj_b = next(p for p in proj_b.json() if p["id"] == proj_id)
    assert matched_proj_b["project_status"] is None, "User B must NOT see User A's project as in_progress"

    # 8. Unauthenticated start returns 401
    unauth_resp = client.post(f"/api/v1/projects/{proj_id}/start")
    assert unauth_resp.status_code == 401

    # 9. Non-existent project returns 404
    not_found_resp = client.post("/api/v1/projects/non-existent-id/start", headers=headers_a)
    assert not_found_resp.status_code == 404

