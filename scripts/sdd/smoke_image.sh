#!/usr/bin/env bash
# Arranca la imagen con una configuración de prueba y comprueba que pide iniciar sesión en su dirección pública,
# que publica dónde hacerlo y que rechaza otras direcciones. No llama a Entra ni a Fabric.
# Uso: bash scripts/sdd/smoke_image.sh <imagen>
set -euo pipefail

container=$(docker run --detach --rm --init --read-only --publish 127.0.0.1::3000 \
  --env ENTRA_TENANT_ID=00000000-0000-0000-0000-000000000000 --env ENTRA_CLIENT_ID=00000000-0000-0000-0000-000000000001 \
  --env ENTRA_CLIENT_SECRET=valor-de-prueba --env DATA_AGENT_MCP_URL=https://api.fabric.microsoft.com/v1/mcp/workspaces/w/dataagents/a/agent \
  --env PUBLIC_URL=https://graficos.example.com "$1")
trap 'docker stop "$container" > /dev/null' EXIT
address=$(docker port "$container" 3000/tcp)

# Llama al servidor como si la petición llegara a esa dirección, sin token.
ask() {
  curl --silent --show-error --max-time 10 --include "http://$address/mcp" \
    --header "Host: $1" --header 'Content-Type: application/json' --header 'Accept: application/json, text/event-stream' \
    --data '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"ask_sales_chart","arguments":{"question":"Compara los ingresos de 2025 por regi\u00f3n."}}}'
}

for _ in $(seq 30); do
  answer=$(ask graficos.example.com 2> /dev/null) && break
  sleep 1
done

[[ $answer == 'HTTP/1.1 401'* && $answer == *'resource_metadata="https://graficos.example.com/.well-known/oauth-protected-resource/mcp"'* ]] \
  || { echo "[ERROR] La imagen no pide iniciar sesión: ${answer:-sin respuesta}"; docker logs "$container"; exit 1; }
metadata=$(curl --silent --max-time 10 --header 'Host: graficos.example.com' "http://$address/.well-known/oauth-protected-resource/mcp")
[[ $metadata == *'"resource":"https://graficos.example.com/mcp"'* ]] || { echo "[ERROR] La imagen no publica dónde iniciar sesión: $metadata"; exit 1; }
[[ $(ask otra.example.com) == 'HTTP/1.1 403'* ]] || { echo "[ERROR] La imagen acepta una dirección que no se ha declarado"; exit 1; }
echo "[OK] La imagen pide iniciar sesión y solo responde en su dirección"
