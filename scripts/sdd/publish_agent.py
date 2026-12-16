"""Publica el borrador del Data Agent. Sin este paso, su endpoint MCP no responde.

Uso:
    python scripts/sdd/publish_agent.py --environment test --dry-run
    python scripts/sdd/publish_agent.py --environment test

Hace la misma llamada que el SDK oficial (fabric-data-agent-sdk 0.1.36a0, publish_staging).
Esa operación no aparece en la referencia pública de la API, así que puede cambiar.
PENDIENTE de comprobar contra un tenant: tarea V03.
"""

from __future__ import annotations

import argparse
import sys
from urllib.parse import quote

import requests

from contract import load_solution, workspace_name
from credentials import get_credential

API = "https://api.fabric.microsoft.com/v1"


class Fabric:
    """Cliente mínimo de la API de Fabric."""

    def __init__(self, credential):
        self.session = requests.Session()
        self.session.headers["Authorization"] = f"Bearer {credential.get_token('https://api.fabric.microsoft.com/.default').token}"

    def _request(self, method: str, path: str, **kwargs) -> dict:
        response = self.session.request(method, f"{API}/{path}", timeout=60, **kwargs)
        if not response.ok:
            raise SystemExit(f"Fabric ha respondido {response.status_code} a {method} {path}: {response.text}")
        return response.json() if response.text.strip() else {}

    def get(self, path: str) -> dict:
        return self._request("GET", path)

    def post(self, path: str, body: dict) -> dict:
        return self._request("POST", path, json=body)


def find_id(fabric, path: str, name: str) -> str:
    """Busca por nombre en un listado de la API, que puede venir en varias páginas."""
    separator = "&" if "?" in path else "?"
    page = fabric.get(path)
    while True:
        for entry in page["value"]:
            if entry["displayName"] == name:
                return entry["id"]
        token = page.get("continuationToken")
        if not token:
            raise SystemExit(f"No se encuentra '{name}'. ¿Está desplegado y tienes acceso?")
        page = fabric.get(f"{path}{separator}continuationToken={quote(token, safe='')}")


def publish(fabric, workspace: str, agent: str, description: str) -> str:
    """Publica el agente y devuelve la URL de su endpoint MCP."""
    workspace_id = find_id(fabric, "workspaces", workspace)
    agent_id = find_id(fabric, f"workspaces/{workspace_id}/items?type=DataAgent", agent)
    fabric.post(f"workspaces/{workspace_id}/dataAgents/{agent_id}/staging/publish", {"publishedDescription": description})
    return f"{API}/mcp/workspaces/{workspace_id}/dataagents/{agent_id}/agent"


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--environment", required=True, help="entorno definido en solution.yml")
    parser.add_argument("--dry-run", action="store_true", help="muestra qué se publicaría sin llamar a Fabric")
    args = parser.parse_args()

    solution = load_solution()
    workspace = workspace_name(solution, args.environment)
    agent = solution["agent"]
    print(f"Workspace:   {workspace}\nAgente:      {agent['item']}\nDescripción: {agent['publish_description']}")
    if args.dry_run:
        print("\nDRY RUN: no se ha llamado a Fabric.")
        return 0

    endpoint = publish(Fabric(get_credential()), workspace, agent["item"], agent["publish_description"])
    print(f"\nPublicado. Endpoint MCP (contiene IDs reales, no lo subas al repositorio):\n{endpoint}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
