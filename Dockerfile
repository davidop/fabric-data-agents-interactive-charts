# El servidor MCP con el widget ya empaquetado. Pregunta al Data Agent de Fabric con la identidad de cada persona
# y no arranca sin su configuración: ENTRA_TENANT_ID, ENTRA_CLIENT_ID, ENTRA_CLIENT_SECRET, DATA_AGENT_MCP_URL y PUBLIC_URL.
#   docker build -t graficos-mcp .

FROM node:24.24.0-alpine3.25 AS widget
WORKDIR /app/src/widget
COPY src/widget/package.json src/widget/package-lock.json ./
RUN npm ci
COPY src/widget/build.ts ./
COPY src/widget/src ./src
RUN npm run build

FROM node:24.24.0-alpine3.25
WORKDIR /app/src/mcp-server
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
COPY src/mcp-server/package.json src/mcp-server/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY src/mcp-server/schema ./schema
COPY src/mcp-server/src ./src
COPY --from=widget /app/src/widget/dist ../widget/dist
USER node
EXPOSE 3000
CMD ["node", "src/main.ts"]
