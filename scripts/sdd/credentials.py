"""Credenciales de Fabric: variables de entorno si están definidas; si no, la sesión de Azure CLI."""

from __future__ import annotations

import os

from azure.identity import AzureCliCredential, ClientSecretCredential

NAMES = ("FABRIC_TENANT_ID", "FABRIC_CLIENT_ID", "FABRIC_CLIENT_SECRET")


def get_credential():
    values = [os.environ.get(name) for name in NAMES]
    if all(values):
        return ClientSecretCredential(*values)
    if os.environ.get("CI"):
        raise SystemExit(f"Faltan credenciales: {', '.join(n for n, v in zip(NAMES, values) if not v)}")
    return AzureCliCredential()
