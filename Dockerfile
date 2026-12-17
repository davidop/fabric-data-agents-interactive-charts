# El servidor MCP con el widget ya empaquetado. Responde con datos simulados y no pide autenticación.
#   docker build -t graficos-mcp .
#   docker run --rm --init -p 127.0.0.1:3000:3000 graficos-mcp

FROM node:24.24.0-alpine3.25 AS widget
WORKDIR /app/src/widget
COPY src/widget/package.json src/widget/package-lock.json ./
RUN npm ci
COPY src/widget/build.ts ./
COPY src/widget/src ./src
RUN npm run build

FROM node:24.24.0-alpine3.25
WORKDIR /app/src/mcp-server
ENV NODE_ENV=production DATA_AGENT_ADAPTER=fixture HOST=0.0.0.0 PORT=3000
COPY src/mcp-server/package.json src/mcp-server/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY src/mcp-server/schema ./schema
COPY src/mcp-server/fixtures ./fixtures
COPY src/mcp-server/src ./src
COPY --from=widget /app/src/widget/dist ../widget/dist
USER node
EXPOSE 3000
CMD ["node", "src/main.ts"]
