import urllib.request
import json

def test_live_system():
    print("=== Testing PathFinder AI Live Endpoints ===")

    # 1. Health
    with urllib.request.urlopen('http://127.0.0.1:8008/api/v1/health') as resp:
        h = json.loads(resp.read().decode())
        print(f"[1. Health Check] Status: {h['status']}, Database: {h['database']}")

    # 2. Login demo student
    login_req = urllib.request.Request(
        'http://127.0.0.1:8008/api/v1/auth/login',
        data=json.dumps({'email': 'student@pathfinder.ai', 'password': 'pathfinder123'}).encode(),
        headers={'Content-Type': 'application/json'}
    )
    with urllib.request.urlopen(login_req) as resp:
        token_data = json.loads(resp.read().decode())
        token = token_data['access_token']
        print("[2. Authentication] JWT Access Token verified.")

    auth_headers = {'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'}

    # 3. Profile
    prof_req = urllib.request.Request('http://127.0.0.1:8008/api/v1/profiles/me', headers=auth_headers)
    with urllib.request.urlopen(prof_req) as resp:
        prof = json.loads(resp.read().decode())
        print(f"[3. Profile] Student Major: {prof.get('specialization')} | Goal: {prof.get('target_career_title')}")

    # 4. Careers
    with urllib.request.urlopen('http://127.0.0.1:8008/api/v1/careers') as resp:
        careers = json.loads(resp.read().decode())
        print(f"[4. Career Catalogue] {len(careers)} industry career paths loaded.")

    # 5. Skill Gaps
    gap_req = urllib.request.Request('http://127.0.0.1:8008/api/v1/skill-gaps/me', headers=auth_headers)
    with urllib.request.urlopen(gap_req) as resp:
        gaps = json.loads(resp.read().decode())
        print(f"[5. Skill Gap Analysis] Goal: {gaps['career_title']} | Weighted Coverage: {gaps['weighted_coverage']}% | Matched: {gaps['matched_count']}, Partial: {gaps['partial_count']}, Missing: {gaps['missing_count']}")

    # 6. AI Recommendations
    rec_req = urllib.request.Request('http://127.0.0.1:8008/api/v1/recommendations/me', headers=auth_headers)
    with urllib.request.urlopen(rec_req) as resp:
        recs = json.loads(resp.read().decode())
        print(f"[6. Recommendations] {len(recs['courses'])} courses, {len(recs['tutorials'])} tutorials, {len(recs['careers'])} career alternatives")
        if recs['courses']:
            top = recs['courses'][0]
            print(f"   Top Pick: '{top['title']}' | Hybrid Score: {top['score_breakdown']['hybrid_score']}")
            print(f"   Why: {top['why_recommended']}")

    # 7. Roadmap
    road_req = urllib.request.Request('http://127.0.0.1:8008/api/v1/roadmaps/me', headers=auth_headers)
    with urllib.request.urlopen(road_req) as resp:
        roadmap = json.loads(resp.read().decode())
        print(f"[7. Learning Roadmap] {len(roadmap['milestones'])} weekly milestones generated.")
        if roadmap['milestones']:
            w1 = roadmap['milestones'][0]
            print(f"   Week 1: '{w1['title']}' (Skills: {', '.join(w1['skills_covered'])})")

    # 8. Projects
    proj_req = urllib.request.Request('http://127.0.0.1:8008/api/v1/projects/recommend', headers=auth_headers, data=b"{}")
    with urllib.request.urlopen(proj_req) as resp:
        projs = json.loads(resp.read().decode())
        print(f"[8. Project Discovery] {len(projs)} portfolio projects ranked for skill gaps.")
        if projs:
            print(f"   Top Project: '{projs[0]['title']}' ({projs[0]['difficulty']})")

    print("\nALL VERIFICATIONS PASSED SUCCESSFULLY!")

if __name__ == '__main__':
    test_live_system()
