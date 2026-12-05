import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient

import app

class ApiTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app.app)

    def test_health_reports_configuration(self):
        response = self.client.get("/api/health")
        self.assertEqual(response.status_code, 200)
        self.assertIn("configured", response.json())

    def test_chat_without_key_is_service_unavailable(self):
        with patch.object(app, "API_KEY", ""):
            response = self.client.post("/api/chat", json={"message": "hello"})
        self.assertEqual(response.status_code, 503)

    def test_invalid_language_is_rejected(self):
        response = self.client.post("/api/chat", json={"message": "hello", "language": "brainfuck"})
        self.assertEqual(response.status_code, 422)

if __name__ == "__main__":
    unittest.main()
