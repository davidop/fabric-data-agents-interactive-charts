"""Comprueba un despliegue con Fabric CLI: sube datos, ejecuta el notebook, busca las tablas
y refresca el modelo semántico.

Uso:
    python scripts/sdd/smoke_test.py --environment test --dry-run
    python scripts/sdd/smoke_test.py --environment test

Requiere una sesión iniciada con `fab auth login`.
"""

from __future__ import annotations

import argparse
import re
import subprocess
import sys
import time

from contract import ROOT, load_solution, workspace_name

GUID = re.compile(r"[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}", re.IGNORECASE)
# Tipos que `fab` 1.9.0 no admite como ruta: se buscan con la API de Fabric.
NOT_IN_FAB_PATHS = {"DataAgent"}


def build_steps(solution: dict, environment: str) -> list[tuple[str, list[str]]]:
    workspace = f"{workspace_name(solution, environment)}.Workspace"
    seed, verify = solution["seed"], solution["verify"]
    lakehouse = f"{workspace}/{seed['lakehouse']}.Lakehouse"
    file_name = seed["source"].rsplit("/", 1)[-1]

    steps = [
        ("existe-api" if item["type"] in NOT_IN_FAB_PATHS else "existe", ["exists", f"{workspace}/{item['name']}.{item['type']}"])
        for item in solution["items"]
    ]
    steps += [
        ("carpeta", ["mkdir", f"{lakehouse}/{seed['target']}"]),
        ("comando", ["cp", f"./{seed['source']}", f"{lakehouse}/{seed['target']}/{file_name}", "-f"]),
        ("job", ["job", "run", f"{workspace}/{verify['run']}", "--timeout", "900"]),
    ]
    steps += [("existe", ["exists", f"{lakehouse}/{table}"]) for table in verify["tables"]]
    steps.append(("refresco", ["refresh", f"{workspace}/{solution['agent']['source']}.SemanticModel"]))
    return steps


def describe(kind: str, command: list[str]) -> str:
    if kind == "refresco":
        return f"$ fab api -A powerbi -X post groups/<workspace>/datasets/<modelo>/refreshes   # {command[1]}"
    if kind == "existe-api":
        item_type = command[1].rsplit(".", 1)[-1]
        return f"$ fab api workspaces/<workspace>/items?type={item_type}   # {command[1]}"
    return f"$ fab {' '.join(command)}"


def fab(command: list[str]) -> tuple[int, str]:
    result = subprocess.run(["fab", *command], cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace")
    return result.returncode, (result.stdout + result.stderr).strip()


def refresh_model(model: str, fab, wait, attempts: int) -> bool:
    """Direct Lake no ve las tablas creadas después de publicar el modelo hasta que se refresca."""
    ids = []
    for path in (model.split("/")[0], model):
        match = GUID.search(fab(["get", path, "-q", "id"])[1])
        if not match:
            print(f"No se ha podido leer el ID de {path}")
            return False
        ids.append(match.group())

    endpoint = f"groups/{ids[0]}/datasets/{ids[1]}/refreshes"
    body = '{"notifyOption": "NoNotification"}'
    _, output = fab(["api", "-A", "powerbi", "-X", "post", endpoint, "-i", body, "-q", "status_code"])
    if "202" not in output:
        print(f"El refresco no ha empezado: {output}")
        return False

    for _ in range(attempts):
        wait(5)
        _, output = fab(["api", "-A", "powerbi", f"{endpoint}?$top=1", "-q", "text.value[0].status"])
        # "Unknown" es lo que devuelve Power BI mientras el refresco está en curso.
        if "unknown" not in output.lower():
            print(output)
            return "completed" in output.lower()
    print("El refresco no ha terminado a tiempo.")
    return False


def item_exists_in_api(path: str, fab) -> bool:
    workspace, item = path.split("/", 1)
    name, item_type = item.rsplit(".", 1)
    match = GUID.search(fab(["get", workspace, "-q", "id"])[1])
    if not match:
        print(f"No se ha podido leer el ID de {workspace}")
        return False
    _, output = fab(["api", f"workspaces/{match.group()}/items?type={item_type}", "-q", "text.value[].displayName"])
    found = name in output.split()
    print("true" if found else f"false: {output}")
    return found


def run_step(kind: str, command: list[str], fab=fab, wait=time.sleep, attempts: int = 60) -> bool:
    if kind == "refresco":
        return refresh_model(command[1], fab, wait, attempts)
    if kind == "existe-api":
        return item_exists_in_api(command[1], fab)
    # `fab mkdir` falla si la carpeta ya existe, y el smoke test tiene que poder repetirse.
    if kind == "carpeta":
        code, output = fab(["exists", command[1]])
        if code == 0 and "true" in output.lower():
            print("ya existe")
            return True

    code, output = fab(command)
    print(output)
    if code != 0:
        return False
    # El código de salida no basta: `fab exists` devuelve 0 aunque el elemento no exista,
    # y `fab job run` también devuelve 0 si el job se cancela.
    if kind == "existe":
        return "true" in output.lower()
    if kind == "job":
        return "completed" in output.lower()
    return True


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--environment", required=True, help="entorno definido en solution.yml")
    parser.add_argument("--dry-run", action="store_true", help="muestra los comandos sin ejecutarlos")
    args = parser.parse_args()

    for kind, command in build_steps(load_solution(), args.environment):
        print(describe(kind, command))
        if not args.dry_run and not run_step(kind, command):
            print("\nSmoke test: ERROR en el paso anterior.")
            return 1

    if args.dry_run:
        print("\nDRY RUN: no se ha llamado a Fabric.")
    else:
        print(f"\nSmoke test: OK. Siguiente paso: publish_agent.py --environment {args.environment}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
