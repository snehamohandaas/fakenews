# ---- Build: compile the static bundle -------------------------------------
FROM node:22.17.1-alpine AS build

WORKDIR /app

# Copy manifests first so dependency layers cache independently of source.
COPY package.json package-lock.json ./

# npm ci installs exactly the lockfile contents, unlike npm install which may
# silently resolve newer versions.
RUN npm ci

COPY . .

# Vite inlines VITE_* variables at build time, so they must be present here
# rather than at container start.
ARG VITE_API_URL
ARG VITE_RECAPTCHA_SITE_KEY
ENV VITE_API_URL=$VITE_API_URL \
    VITE_RECAPTCHA_SITE_KEY=$VITE_RECAPTCHA_SITE_KEY

RUN npm run build

# ---- Runtime: serve the bundle with nginx ---------------------------------
FROM nginx:1.27-alpine AS runtime

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
