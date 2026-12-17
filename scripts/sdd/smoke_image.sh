#!/usr/bin/env bash
# Arranca la imagen con una dirección pública y comprueba que la acepta, que rechaza otras y que responde con datos simulados.
# Uso: bash scripts/sdd/smoke_image.sh <imagen>
set -euo pipefail

container=$(docker run --detach --rm --init --read-only --publish 127.0.0.1::3000 --env PUBLIC_URL=https://graficos.example.com "$1")
trap 'docker stop "$container" > /dev/null' EXIT
address=$(docker port "$container" 3000/tcp)

# Pregunta al servidor como si la petición llegara a la dirección pública indicada.
ask() {
  curl --silent --show-error --max-time 10 --write-out '\n%{http_code}' "http://$address/mcp" \
    --header "Host: $1" --header 'Content-Type: application/json' --header 'Accept: application/json, text/event-stream' \
    --data '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"ask_sales_chart","arguments":{"question":"Compara los ingresos de 2025 por regi\u00f3n."}}}'
}

for _ in $(seq 30); do
  answer=$(ask graficos.example.com 2> /dev/null) && break
  sleep 1
done

[[ $answer == *'"simulated":true'* && $answer == *$'\n200' ]] || { echo "[ERROR] La imagen no responde: ${answer:-sin respuesta}"; docker logs "$container"; exit 1; }
[[ $(ask otra.example.com) == *$'\n403' ]] || { echo "[ERROR] La imagen acepta una dirección que no se ha declarado"; exit 1; }
echo "[OK] La imagen responde con datos simulados y solo en su dirección"
