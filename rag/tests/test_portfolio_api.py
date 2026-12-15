import os
import unittest
from contextlib import ExitStack
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

_previous_cors_origins = os.environ.get("APP_CORS_ORIGINS")
os.environ["APP_CORS_ORIGINS"] = (
    "https://asimhusain.me,https://www.asimhusain.me,http://localhost:5500"
)

from fastapi.testclient import TestClient

from app.config import settings
from app.main import app

if _previous_cors_origins is None:
    os.environ.pop("APP_CORS_ORIGINS", None)
else:
    os.environ["APP_CORS_ORIGINS"] = _previous_cors_origins


PORTFOLIO_ORIGIN = "https://www.asimhusain.me"
LOCAL_ORIGIN = "http://localhost:5500"


class PortfolioApiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.security_patcher = patch.multiple(
            settings,
            SECURITY_REQUIRE_HTTPS=True,
            SECURITY_OFFLINE_LOCK=True,
            SECURITY_RATE_LIMIT=True,
            SECURITY_SCAN_UPLOADS=True,
            SECURITY_AUDIT_ENABLED=True,
            SECURITY_PROMPT_SCREEN=True,
            SECURITY_PII_MASKING=True,
        )
        cls.security_patcher.start()
        cls.client = TestClient(
            app,
            base_url="https://ragpipeline.grayground-1f565d06.centralindia.azurecontainerapps.io",
        )

    @classmethod
    def tearDownClass(cls):
        cls.security_patcher.stop()

    def test_query_preflight_allows_portfolio_origin(self):
        response = self.client.options(
            "/api/v1/query",
            headers={
                "Origin": PORTFOLIO_ORIGIN,
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "content-type",
            },
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.headers["access-control-allow-origin"], PORTFOLIO_ORIGIN)
        self.assertIn("POST", response.headers["access-control-allow-methods"])

    def test_local_query_origin_passes_cors_and_csrf_checks(self):
        response = self.client.post(
            "/api/v1/query",
            headers={
                "Origin": LOCAL_ORIGIN,
                "Sec-Fetch-Site": "cross-site",
            },
            json={"query": ""},
        )

        self.assertEqual(response.status_code, 422)
        self.assertEqual(response.headers["access-control-allow-origin"], LOCAL_ORIGIN)

    def test_status_contract_is_available_to_portfolio(self):
        fake_store = SimpleNamespace(
            active_mode="local",
            embeddings=SimpleNamespace(model="test-model"),
            count=lambda: 17,
        )
        with (
            patch("app.api.routes.get_vector_store", return_value=fake_store),
            patch("app.main.audit"),
        ):
            response = self.client.get(
                "/api/v1/status",
                headers={"Origin": PORTFOLIO_ORIGIN},
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.headers["access-control-allow-origin"], PORTFOLIO_ORIGIN)
        self.assertEqual(response.json()["document_count"], 17)

    def test_query_response_matches_existing_assistant_contract(self):
        class FakeChatHistory:
            def session_exists(self, session_id):
                return True

            def add_turn(self, *args):
                return None, 42

        plan = SimpleNamespace(direct_answer=lambda: "Mock answer")
        route_patches = (
            patch("app.api.routes.apply_feedback_preferences", return_value={}),
            patch("app.api.routes.enforce_query_security"),
            patch("app.api.routes.conversation_context", new_callable=AsyncMock, return_value=[]),
            patch(
                "app.api.routes.prepare_query",
                new_callable=AsyncMock,
                return_value=(plan, [], {}),
            ),
            patch("app.api.routes.get_chat_history", return_value=FakeChatHistory()),
            patch("app.api.routes.record_knowledge_gap"),
            patch("app.api.routes.observe_answer"),
            patch("app.core.evaluation.EvaluationStore", return_value=SimpleNamespace(record=lambda _: None)),
            patch("app.main.audit"),
        )
        with ExitStack() as stack:
            for route_patch in route_patches:
                stack.enter_context(route_patch)
            response = self.client.post(
                "/api/v1/query",
                headers={
                    "Origin": PORTFOLIO_ORIGIN,
                    "Sec-Fetch-Site": "cross-site",
                },
                json={"query": "What does Asim do?", "session_id": "smoke-test"},
            )

        self.assertEqual(response.status_code, 200, response.text)
        self.assertEqual(response.headers["access-control-allow-origin"], PORTFOLIO_ORIGIN)
        self.assertEqual(response.json()["answer"], "Mock answer")
        self.assertEqual(response.json()["session_id"], "smoke-test")

    def test_unlisted_origin_cannot_post_queries(self):
        with patch("app.main.audit"):
            response = self.client.post(
                "/api/v1/query",
                headers={
                    "Origin": "https://untrusted.example",
                    "Sec-Fetch-Site": "cross-site",
                },
                json={"query": ""},
            )

        self.assertEqual(response.status_code, 403)
        self.assertNotIn("access-control-allow-origin", response.headers)


if __name__ == "__main__":
    unittest.main()
