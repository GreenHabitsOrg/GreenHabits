import copy
import importlib
import os
import sys
import unittest
from types import SimpleNamespace


FUNCTIONS_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if FUNCTIONS_DIR not in sys.path:
    sys.path.insert(0, FUNCTIONS_DIR)


class FakeIncrement:
    def __init__(self, amount):
        self.amount = amount


class _FakeServerTimestamp:
    pass


class _FakeDeleteField:
    pass


class FakeFirestoreModule:
    SERVER_TIMESTAMP = _FakeServerTimestamp()
    DELETE_FIELD = _FakeDeleteField()

    def __init__(self, client):
        self._client = client

    def client(self):
        return self._client

    def Increment(self, amount):
        return FakeIncrement(amount)

    def transactional(self, func):
        return func


class FakeDocumentSnapshot:
    def __init__(self, data):
        self._data = copy.deepcopy(data) if data is not None else None

    @property
    def exists(self):
        return self._data is not None

    def exists(self):
        return self._data is not None

    def to_dict(self):
        return copy.deepcopy(self._data) if self._data is not None else None


class FakeTransaction:
    def __init__(self, client):
        self._client = client

    def get(self, doc_ref):
        return doc_ref.get(transaction=self)

    def set(self, doc_ref, data, merge=False):
        doc_ref.set(data, merge=merge)

    def update(self, doc_ref, data):
        doc_ref.update(data)


class FakeCollectionReference:
    def __init__(self, client, path):
        self._client = client
        self._path = path

    def document(self, doc_id=None):
        if doc_id is None:
            doc_id = self._client._generate_id()
        return FakeDocumentReference(self._client, f"{self._path}/{doc_id}", doc_id)


class FakeDocumentReference:
    def __init__(self, client, path, doc_id):
        self._client = client
        self._path = path
        self.id = doc_id

    def collection(self, name):
        return FakeCollectionReference(self._client, f"{self._path}/{name}")

    def get(self, transaction=None):
        data = self._client._docs.get(self._path)
        return FakeDocumentSnapshot(data)

    def set(self, data, merge=False):
        if not merge or self._path not in self._client._docs:
            self._client._docs[self._path] = {}
        existing = self._client._docs.get(self._path, {})
        updated = _merge_payload(existing, data, merge=merge)
        self._client._docs[self._path] = updated

    def update(self, data):
        if self._path not in self._client._docs:
            raise KeyError(f"Missing document for update: {self._path}")
        existing = self._client._docs.get(self._path, {})
        updated = _merge_payload(existing, data, merge=True)
        self._client._docs[self._path] = updated


class FakeFirestoreClient:
    def __init__(self):
        self._docs = {}
        self._id_counter = 0

    def collection(self, name):
        return FakeCollectionReference(self, name)

    def transaction(self):
        return FakeTransaction(self)

    def _generate_id(self):
        self._id_counter += 1
        return f"auto_{self._id_counter}"


def _merge_payload(target, payload, merge=True):
    if not merge:
        return _apply_payload({}, payload)

    current = copy.deepcopy(target) if isinstance(target, dict) else {}
    return _apply_payload(current, payload)


def _apply_payload(target, payload):
    for key, value in payload.items():
        if isinstance(value, _FakeDeleteField):
            target.pop(key, None)
            continue

        if isinstance(value, FakeIncrement):
            existing_value = target.get(key, 0)
            if not isinstance(existing_value, (int, float)):
                existing_value = 0
            target[key] = existing_value + value.amount
            continue

        if isinstance(value, _FakeServerTimestamp):
            target[key] = "SERVER_TIMESTAMP"
            continue

        if isinstance(value, dict):
            existing_map = target.get(key)
            if not isinstance(existing_map, dict):
                existing_map = {}
            target[key] = _apply_payload(existing_map, value)
            continue

        target[key] = value

    return target


class MotionValidationIntegrationTests(unittest.TestCase):
    def setUp(self):
        self.client = FakeFirestoreClient()
        self.fake_firestore = FakeFirestoreModule(self.client)

        import firebase_admin

        firebase_admin._apps = [object()]
        firebase_admin.initialize_app = lambda: None
        sys.modules["firebase_admin.firestore"] = self.fake_firestore
        firebase_admin.firestore = self.fake_firestore

        self.ingest_service = importlib.reload(importlib.import_module("services.ingest_service"))
        importlib.reload(importlib.import_module("database.firestore"))
        self.orchestrator_service = importlib.reload(importlib.import_module("services.orchestrator_service"))

    def _run_validation(self, payload):
        parsed = self.ingest_service._parse_and_validate_payload(payload)
        job_id = self.ingest_service._create_validation_job(parsed)
        event = SimpleNamespace(params={"jobId": job_id}, data={"exists": True})
        self.orchestrator_service.process_validation_job_document_created(event)
        return job_id

    def _build_payload(self, user_id, company_id, task_id, lat_delta, duration_ms, step_count):
        start_ts = 1_700_000_000_000
        end_ts = start_ts + duration_ms
        return {
            "userId": user_id,
            "companyId": company_id,
            "taskId": task_id,
            "taskType": "motion",
            "routeTimeline": [
                {"latitude": 44.43, "longitude": 26.10, "timestamp": start_ts},
                {"latitude": 44.43 + lat_delta, "longitude": 26.10, "timestamp": end_ts},
            ],
            "stepCount": step_count,
            "isMocked": False,
        }

    def _get_user_doc(self, user_id):
        return self.client.collection("users").document(user_id).get()

    def test_valid_walking_updates_user_stats(self):
        payload = self._build_payload(
            user_id="user-valid",
            company_id="company-1",
            task_id="task-1",
            lat_delta=0.009,
            duration_ms=600000,
            step_count=1500,
        )

        job_id = self._run_validation(payload)

        job_snapshot = self.client.collection("validation_jobs").document(job_id).get()
        job_data = job_snapshot.to_dict()
        self.assertEqual(job_data.get("status"), "validated")

        user_snapshot = self._get_user_doc("user-valid")
        self.assertTrue(user_snapshot.exists)
        stats = user_snapshot.to_dict().get("stats")

        self.assertEqual(stats.get("totalPoints"), 1)
        self.assertEqual(stats.get("availablePoints"), 1)
        self.assertEqual(stats.get("completedHabits"), 1)
        self.assertEqual(stats.get("currentStreak"), 1)
        self.assertEqual(stats.get("longestStreak"), 1)
        self.assertAlmostEqual(stats.get("carbonSaved"), 0.12, places=2)

        completion_snapshot = (
            self.client.collection("users")
            .document("user-valid")
            .collection("taskCompletions")
            .document(job_id)
            .get()
        )
        self.assertTrue(completion_snapshot.exists)

    def test_reject_too_fast_does_not_update_user_stats(self):
        payload = self._build_payload(
            user_id="user-fast",
            company_id="company-1",
            task_id="task-2",
            lat_delta=0.009,
            duration_ms=60000,
            step_count=1500,
        )

        job_id = self._run_validation(payload)
        job_snapshot = self.client.collection("validation_jobs").document(job_id).get()
        job_data = job_snapshot.to_dict()

        self.assertEqual(job_data.get("status"), "rejected")
        self.assertEqual(job_data.get("resultCode"), "speed_too_high")
        self.assertFalse(self._get_user_doc("user-fast").exists)

    def test_reject_low_steps_does_not_update_user_stats(self):
        payload = self._build_payload(
            user_id="user-low-steps",
            company_id="company-1",
            task_id="task-3",
            lat_delta=0.009,
            duration_ms=600000,
            step_count=100,
        )

        job_id = self._run_validation(payload)
        job_snapshot = self.client.collection("validation_jobs").document(job_id).get()
        job_data = job_snapshot.to_dict()

        self.assertEqual(job_data.get("status"), "rejected")
        self.assertEqual(job_data.get("resultCode"), "steps_per_km_too_low")
        self.assertFalse(self._get_user_doc("user-low-steps").exists)

    def test_reject_distance_too_short_does_not_update_user_stats(self):
        payload = self._build_payload(
            user_id="user-short",
            company_id="company-1",
            task_id="task-4",
            lat_delta=0.0001,
            duration_ms=600000,
            step_count=500,
        )

        job_id = self._run_validation(payload)
        job_snapshot = self.client.collection("validation_jobs").document(job_id).get()
        job_data = job_snapshot.to_dict()

        self.assertEqual(job_data.get("status"), "rejected")
        self.assertEqual(job_data.get("resultCode"), "distance_too_short")
        self.assertFalse(self._get_user_doc("user-short").exists)


if __name__ == "__main__":
    unittest.main()
