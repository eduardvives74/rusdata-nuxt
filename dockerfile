FROM node:24-bookworm AS build

RUN npm install --global bun@1.4.5
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --ignore-scripts && npm rebuild bcrypt

COPY . .
RUN SKIP_DB=true RUSDATA_DEMO=true BASE_URL=http://localhost:3010 bun run build

FROM node:24-bookworm-slim
WORKDIR /app
ENV HOST=0.0.0.0 PORT=3000
COPY --from=build /app/.output ./
EXPOSE 3000
CMD ["node", "server/index.mjs"]
