import json
import re
import struct

import pytest

from contract import ROOT, load_solution
from validate_spec import GUID

AGENT = ROOT / "src/m365-agent"
PACKAGE = AGENT / "appPackage"
PLACEHOLDER = re.compile(r"\$\{\{(\w+)\}\}")


def read(name: str) -> dict:
    return json.loads((PACKAGE / name).read_text(encoding="utf-8"))


def test_agent_connects_to_the_mcp_server_through_placeholders():
    """RF-09: el paquete no lleva la dirección del servidor ni el ID de la autenticación."""
    [action] = read("declarativeAgent.json")["actions"]
    [runtime] = read(action["file"])["runtimes"]
    assert runtime["type"] == "RemoteMCPServer"
    assert runtime["spec"] == {"url": "${{MCP_SERVER_URL}}"}
    assert runtime["auth"] == {"type": "OAuthPluginVault", "reference_id": "${{MCP_AUTH_ID}}"}


def test_copilot_discovers_the_tool_at_runtime():
    """Sin una copia de la herramienta que pueda quedarse vieja."""
    plugin = read("ai-plugin.json")
    assert plugin["functions"] == []
    assert plugin["runtimes"][0]["run_for_functions"] == ["*"]


def test_package_has_no_environment_ids_or_urls():
    """RNF-02: solo enlaces públicos a los esquemas, a este repositorio y al inicio de sesión de Entra, con el tenant como variable."""
    allowed = ("https://developer.microsoft.com/", "https://aka.ms/", "https://github.com/davidop/",
               "https://login.microsoftonline.com/${{ENTRA_TENANT_ID}}/")
    files = [path for pattern in ("appPackage/*.json", "appPackage/*.txt", "*.yml", "env/*.sample") for path in AGENT.glob(pattern)]
    assert len(files) == 6
    for path in files:
        content = path.read_text(encoding="utf-8")
        assert not GUID.search(content), path.name
        assert [url for url in re.findall(r"https?://[^\s\"']+", content) if not url.startswith(allowed)] == [], path.name


def test_every_placeholder_is_documented_without_a_value():
    used = {name for path in [*PACKAGE.glob("*.json"), AGENT / "m365agents.yml"] for name in PLACEHOLDER.findall(path.read_text(encoding="utf-8"))}
    sample = dict(line.split("=", 1) for line in (AGENT / "env/.env.dev.sample").read_text(encoding="utf-8").splitlines() if "=" in line and not line.startswith("#"))
    # Un secreto no va en el archivo: se pasa al ejecutar provision, y la plantilla lo explica.
    sample_text = (AGENT / "env/.env.dev.sample").read_text(encoding="utf-8")
    secrets = {name for name in used if name.startswith("SECRET_")}
    assert {name for name in secrets if name not in sample_text} == set()
    assert used - secrets - set(sample) == set()
    assert {name: value for name, value in sample.items() if value} == {"TEAMSFX_ENV": "dev"}


def test_instructions_name_the_tool_and_fit():
    solution = load_solution()
    assert read("declarativeAgent.json")["instructions"] == "$[file('instruction.txt')]"
    instructions = (PACKAGE / "instruction.txt").read_text(encoding="utf-8")
    assert solution["mcp"]["tool"] in instructions
    assert len(instructions) <= 8000


def test_conversation_starters_are_the_demo_questions_with_a_chart():
    starters = [starter["text"] for starter in read("declarativeAgent.json")["conversation_starters"]]
    assert starters == [question["question"] for question in load_solution()["demo_questions"] if question["chart"]]


@pytest.mark.parametrize(("icon", "size"), [("color", 192), ("outline", 32)])
def test_icons_have_the_size_teams_requires(icon, size):
    header = (PACKAGE / read("manifest.json")["icons"][icon]).read_bytes()[:24]
    assert header[:8] == b"\x89PNG\r\n\x1a\n"
    assert struct.unpack(">II", header[16:24]) == (size, size)
