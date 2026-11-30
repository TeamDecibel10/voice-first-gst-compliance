FROM node:22-bookworm-slim
RUN corepack enable && corepack prepare pnpm@10.15.0 --activate
WORKDIR /app
COPY package.json pnpm-workspace.yaml .npmrc pnpm-lock.yaml ./
COPY apps/mobile/package.json apps/mobile/package.json
COPY packages/gst-core/package.json packages/gst-core/package.json
COPY packages/demo-seed/package.json packages/demo-seed/package.json
RUN pnpm install --frozen-lockfile
COPY . .
RUN rm -rf apps/mobile/app/dev
ENV EXPO_PUBLIC_SUPABASE_URL=
ENV EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
ENV EXPO_PUBLIC_SHOW_HANDSHAKE_PANEL=false
ENV EXPO_PUBLIC_SHOW_TEST_PANEL=false
ENV EXPO_PUBLIC_DEMO_ENABLED=true
ENV CI=1
RUN pnpm -C apps/mobile run export:web
ENV PORT=3000
EXPOSE 3000
CMD ["node", "scripts/serve-web.mjs", "apps/mobile/dist"]
