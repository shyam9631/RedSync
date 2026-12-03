import pytest

from app.models import BloodStock, Hospital, User
from app.models_more import Notification
from app.security import hash_password

ADMIN_EMAIL = "admin@example.com"
ADMIN_PASSWORD = "AdminPass123"


@pytest.fixture
def admin(client, db_session):
    db_session.add(
        User(role="admin", name="Admin", email=ADMIN_EMAIL, password_hash=hash_password(ADMIN_PASSWORD))
    )
    db_session.commit()
    response = client.post("/admin/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert response.status_code == 200, response.text
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


def test_admin_login_wrong_password_and_non_admin(client, admin, hospital):
    wrong = client.post("/admin/login", json={"email": ADMIN_EMAIL, "password": "nope"})
    assert wrong.status_code == 401
    # A hospital staff account cannot sign in on the admin login
    staff = client.post("/admin/login", json={"email": hospital["email"], "password": hospital["password"]})
    assert staff.status_code == 401


def test_admin_endpoints_need_an_admin(client, admin, hospital, donor):
    assert client.get("/admin/stats").status_code == 401
    assert client.get("/admin/hospitals", headers=hospital["headers"]).status_code == 403
    assert client.get("/admin/hospitals", headers=donor["headers"]).status_code == 403
    assert client.post("/admin/hospitals/1/approve", headers=donor["headers"]).status_code == 403


def test_stats_and_status_filters(client, admin, hospital, pending_hospital, donor):
    stats = client.get("/admin/stats", headers=admin).json()
    assert stats["hospitals"] == {"pending": 1, "approved": 1, "rejected": 0}
    assert stats["donors"] == 1

    pending = client.get("/admin/hospitals", headers=admin).json()
    assert [h["id"] for h in pending] == [pending_hospital["id"]]
    assert pending[0]["staff_email"] == pending_hospital["email"]
    assert pending[0]["license_uploaded"] is False

    everything = client.get("/admin/hospitals?status=all", headers=admin).json()
    assert len(everything) == 2
    assert client.get("/admin/hospitals?status=bogus", headers=admin).status_code == 422


def test_approve_creates_code_stock_and_lets_staff_sign_in(client, admin, pending_hospital, db_session):
    hid = pending_hospital["id"]
    response = client.post(f"/admin/hospitals/{hid}/approve", headers=admin)
    assert response.status_code == 200
    code = response.json()["facility_code"]
    assert code == f"HSP-{hid:04d}"
    assert response.json()["staff_email"] == pending_hospital["email"]

    assert db_session.query(BloodStock).filter_by(hospital_id=hid).count() == 8
    db_session.expire_all()
    note = db_session.query(Notification).filter_by(title="Application approved").one()
    assert code in note.text

    login = client.post(
        "/auth/hospital/login",
        json={"facility_code": code, "email": pending_hospital["email"], "password": pending_hospital["password"]},
    )
    assert login.status_code == 200

    # Approving twice changes nothing and does not send a second notification
    again = client.post(f"/admin/hospitals/{hid}/approve", headers=admin)
    assert again.json()["facility_code"] == code
    db_session.expire_all()
    assert db_session.query(Notification).filter_by(title="Application approved").count() == 1


def test_reject_with_reason_blocks_login_and_can_be_approved_later(client, admin, pending_hospital, db_session):
    hid = pending_hospital["id"]
    response = client.post(
        f"/admin/hospitals/{hid}/reject", headers=admin, json={"reason": "Registration number not valid"}
    )
    assert response.status_code == 200
    db_session.expire_all()
    note = db_session.query(Notification).filter_by(title="Application not approved").one()
    assert "Registration number not valid" in note.text
    assert db_session.get(Hospital, hid).status == "rejected"

    blocked = client.post(
        "/auth/hospital/login",
        json={
            "facility_code": f"HSP-{hid:04d}",
            "email": pending_hospital["email"],
            "password": pending_hospital["password"],
        },
    )
    assert blocked.status_code == 403

    # Rejecting again does not send a second notification
    client.post(f"/admin/hospitals/{hid}/reject", headers=admin)
    db_session.expire_all()
    assert db_session.query(Notification).filter_by(title="Application not approved").count() == 1

    # An admin can change their mind
    assert client.post(f"/admin/hospitals/{hid}/approve", headers=admin).status_code == 200
    assert client.get("/admin/hospitals?status=rejected", headers=admin).json() == []


def test_reject_without_body_and_approved_cannot_be_rejected(client, admin, hospital, pending_hospital):
    assert client.post(f"/admin/hospitals/{pending_hospital['id']}/reject", headers=admin).status_code == 200
    assert client.post(f"/admin/hospitals/{hospital['id']}/reject", headers=admin).status_code == 409
    too_long = client.post(
        f"/admin/hospitals/{pending_hospital['id']}/reject", headers=admin, json={"reason": "x" * 201}
    )
    assert too_long.status_code == 422


def test_unknown_hospital_returns_404(client, admin):
    assert client.post("/admin/hospitals/9999/approve", headers=admin).status_code == 404
    assert client.post("/admin/hospitals/9999/reject", headers=admin).status_code == 404
    assert client.get("/admin/hospitals/9999/license", headers=admin).status_code == 404


def test_license_upload_and_admin_view(client, admin, pending_hospital, tmp_path, monkeypatch):
    # Keep the test file out of the real uploads folder
    from app.routers import admin as admin_router, public as public_router

    monkeypatch.setattr(admin_router, "UPLOAD_DIR", tmp_path)
    monkeypatch.setattr(public_router, "UPLOAD_DIR", tmp_path)
    hid = pending_hospital["id"]
    assert client.get(f"/admin/hospitals/{hid}/license", headers=admin).status_code == 404

    pdf = b"%PDF-1.4\n1 0 obj\n<<>>\nendobj\n"
    uploaded = client.post(
        "/public/hospital-license",
        data={"email": pending_hospital["email"], "password": pending_hospital["password"]},
        files={"file": ("license.pdf", pdf, "application/pdf")},
    )
    assert uploaded.status_code == 200, uploaded.text

    row = client.get("/admin/hospitals", headers=admin).json()[0]
    assert row["license_uploaded"] is True

    fetched = client.get(f"/admin/hospitals/{hid}/license", headers=admin)
    assert fetched.status_code == 200
    assert fetched.content == pdf
    # Only admins can open it
    assert client.get(f"/admin/hospitals/{hid}/license").status_code == 401