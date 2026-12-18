"""Despliegue, publicación y smoke test. Ninguno de estos tests llama a Fabric."""

import json
import subprocess
import sys

import pytest

import publish_agent
import smoke_test
from contract import ROOT, load_solution

SOLUTION = load_solution()
WORKSPACE_ID = "11111111-1111-1111-1111-111111111111"
ITEM_ID = "22222222-2222-2222-2222-222222222222"


@pytest.mark.parametrize("script", ["deploy.py", "publish_agent.py", "smoke_test.py"])
def test_dry_run_needs_no_credentials_and_names_the_workspace(script):
    result = subprocess.run(
        [sys.executable, f"scripts/sdd/{script}", "--environment", "test", "--dry-run"],
        cwd=ROOT, capture_output=True, text=True, encoding="utf-8",
    )
    assert result.returncode == 0, result.stdout + result.stderr
    assert "ws-graficosia-test" in result.stdout
    assert "ws-graficosia-dev" not in result.stdout
    assert "DRY RUN" in result.stdout


class FakeFabric:
    """Responde como la API de Fabric y anota lo que se le pide."""

    def __init__(self, items=("da_ventas",), status=200):
        self.items, self.status, self.posts = items, status, []

    def get(self, path):
        if path == "workspaces":
            return {"value": [{"id": "otro", "displayName": "otro"}], "continuationToken": "a b"}
        if path == "workspaces?continuationToken=a%20b":
            return {"value": [{"id": WORKSPACE_ID, "displayName": "ws-graficosia-test"}]}
        assert path == f"workspaces/{WORKSPACE_ID}/items?type=DataAgent"
        return {"value": [{"id": ITEM_ID, "displayName": name} for name in self.items]}

    def post(self, path, body):
        self.posts.append((path, body))
        return {}


def test_agent_is_published_with_the_description_of_the_contract():
    fabric = FakeFabric()
    endpoint = publish_agent.publish(fabric, "ws-graficosia-test", "da_ventas", "Responde sobre ventas")
    assert fabric.posts == [
        (f"workspaces/{WORKSPACE_ID}/dataAgents/{ITEM_ID}/staging/publish", {"publishedDescription": "Responde sobre ventas"})
    ]
    assert WORKSPACE_ID in endpoint and ITEM_ID in endpoint


def test_publishing_stops_if_the_agent_was_not_deployed():
    fabric = FakeFabric(items=())
    with pytest.raises(SystemExit, match="da_ventas"):
        publish_agent.publish(fabric, "ws-graficosia-test", "da_ventas", "x")
    assert fabric.posts == []


def test_smoke_test_checks_every_item_and_table_of_the_contract():
    commands = [" ".join(command) for _, command in smoke_test.build_steps(SOLUTION, "test")]
    for item in SOLUTION["items"]:
        assert f"exists ws-graficosia-test.Workspace/{item['name']}.{item['type']}" in commands
    for table in SOLUTION["verify"]["tables"]:
        assert f"exists ws-graficosia-test.Workspace/lh_ventas.Lakehouse/{table}" in commands


def test_semantic_model_is_refreshed_after_creating_the_tables():
    """Direct Lake no ve las tablas creadas después de publicar el modelo hasta que se refresca."""
    kinds = [kind for kind, _ in smoke_test.build_steps(SOLUTION, "test")]
    assert kinds.index("job") < kinds.index("refresco")


def test_exit_code_alone_is_not_trusted():
    assert not smoke_test.run_step("existe", ["exists", "x"], fab=lambda _: (0, "* false"))
    assert not smoke_test.run_step("job", ["job", "run", "x"], fab=lambda _: (0, "finished with status: Cancelled"))
    assert smoke_test.run_step("existe", ["exists", "x"], fab=lambda _: (0, "* true"))


def test_existing_folder_is_not_created_again():
    calls = []

    def fab(command):
        calls.append(command[0])
        return 0, "* true"

    assert smoke_test.run_step("carpeta", ["mkdir", "x"], fab=fab)
    assert calls == ["exists"]


def fake_refresh(post_status, history):
    """Imita a `fab` durante un refresco. `history` son los estados que devuelve cada consulta."""
    states = iter(history)

    def fab(command):
        if command[0] == "get":
            return 0, ITEM_ID if "SemanticModel" in command[1] else WORKSPACE_ID
        if "post" in command:
            assert f"groups/{WORKSPACE_ID}/datasets/{ITEM_ID}/refreshes" in command
            assert json.loads(command[command.index("-i") + 1]) == {"notifyOption": "NoNotification"}
            return 0, post_status
        return 0, next(states)

    return fab


@pytest.mark.parametrize(
    ("post_status", "history", "expected"),
    [("202", ["Unknown", "Completed"], True), ("202", ["Failed"], False), ("403", [], False), ("202", ["Unknown"] * 3, False)],
)
def test_refresh_waits_for_the_result(post_status, history, expected):
    command = ["refresh", "ws.Workspace/sm_ventas.SemanticModel"]
    fab = fake_refresh(post_status, history)
    assert smoke_test.run_step("refresco", command, fab=fab, wait=lambda _: None, attempts=3) is expected


def test_data_agent_is_checked_through_the_api():
    """`fab` 1.9.0 no admite rutas de Data Agent: `fab exists` devuelve InvalidPath aunque exista."""
    steps = dict((" ".join(command), kind) for kind, command in smoke_test.build_steps(SOLUTION, "test"))
    assert steps["exists ws-graficosia-test.Workspace/da_ventas.DataAgent"] == "existe-api"
    assert steps["exists ws-graficosia-test.Workspace/sm_ventas.SemanticModel"] == "existe"

    calls = []

    def fab(command):
        calls.append(command)
        if command[0] == "get":
            return 0, WORKSPACE_ID
        return 0, "da_ventas"

    command = ["exists", "ws.Workspace/da_ventas.DataAgent"]
    assert smoke_test.run_step("existe-api", command, fab=fab)
    assert calls[0] == ["get", "ws.Workspace", "-q", "id"]
    assert calls[1][:2] == ["api", f"workspaces/{WORKSPACE_ID}/items?type=DataAgent"]
    assert not smoke_test.run_step("existe-api", command, fab=lambda c: (0, WORKSPACE_ID if c[0] == "get" else "otro_agente"))
