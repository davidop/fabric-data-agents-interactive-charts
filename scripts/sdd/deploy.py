"""Publica fabric-src/ en el workspace de un entorno con fabric-cicd.

Uso:
    python scripts/sdd/deploy.py --environment test --dry-run
    python scripts/sdd/deploy.py --environment test

El Data Agent se despliega como borrador. Para publicarlo: publish_agent.py.
"""

from __future__ import annotations

import argparse
import sys

import yaml
from fabric_cicd import FabricWorkspace, publish_all_items, unpublish_all_orphan_items
# API interna: fabric-cicd no expone otra forma de validar parameter.yml sin conectarse.
# Por eso la versión está fijada en requirements.txt.
from fabric_cicd._parameter._utils import validate_parameter_file

from contract import ITEM_ROOT, item_types, load_solution, workspace_name
from credentials import get_credential
from validate_spec import main as validate_spec


def print_plan(solution: dict, environment: str, workspace: str) -> None:
    print(f"\nEntorno:   {environment}\nWorkspace: {workspace}\nÍtems:")
    for item in solution["items"]:
        print(f"  - {item['name']}.{item['type']}  ({', '.join(item['requirements'])})")
    print("Parámetros:")
    for rule in yaml.safe_load((ITEM_ROOT / "parameter.yml").read_text(encoding="utf-8"))["find_replace"]:
        print(f"  - {rule['item_name']}: {rule['find_value']} → {rule['replace_value'][environment]}")


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--environment", required=True, help="entorno definido en solution.yml")
    parser.add_argument("--dry-run", action="store_true", help="valida y muestra el plan sin llamar a Fabric")
    parser.add_argument("--prune", action="store_true", help="borra del workspace los ítems que ya no están en Git")
    args = parser.parse_args()

    solution = load_solution()
    workspace = workspace_name(solution, args.environment)

    if validate_spec() != 0:
        return 1
    if not validate_parameter_file(str(ITEM_ROOT), item_types(solution), args.environment):
        print("parameter.yml no es válido.")
        return 1

    print_plan(solution, args.environment, workspace)
    if args.dry_run:
        print("\nDRY RUN: no se ha llamado a Fabric.")
        return 0

    target = FabricWorkspace(
        workspace_name=workspace,
        environment=args.environment,
        repository_directory=str(ITEM_ROOT),
        item_type_in_scope=item_types(solution),
        token_credential=get_credential(),
    )
    publish_all_items(target)
    if args.prune:
        unpublish_all_orphan_items(target)

    print(f"\nPublicado en {workspace}. Siguiente paso: smoke_test.py --environment {args.environment}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
