# ---- stage 1: build da SPA (Vite/React) ----
FROM node:24-alpine AS web
WORKDIR /app/web
COPY web/package.json ./
RUN npm install
COPY web/ ./
# vite.config aponta outDir para ../internal/web/dist -> /app/internal/web/dist
RUN npm run build

# ---- stage 2: build do binario Go (com a dist embedada) ----
FROM golang:1.25-alpine AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
# traz a SPA buildada para o local do go:embed (sobrescreve o placeholder)
COPY --from=web /app/internal/web/dist ./internal/web/dist
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -o /sentinel ./cmd/sentinel

# ---- stage 3: runtime minimo ----
# distroless static (roda como root): precisa ler o docker.sock (root:docker na VM).
FROM gcr.io/distroless/static-debian12
COPY --from=build /sentinel /sentinel
EXPOSE 8088
ENTRYPOINT ["/sentinel"]
