FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY next.config.js ./
COPY app ./app
ENV NEXT_TELEMETRY_DISABLED=1
ARG STAFF_ACCESS=0
ENV NEXT_PUBLIC_STAFF_ACCESS=$STAFF_ACCESS
RUN npm run build

FROM nginx:stable-alpine
COPY deploy/https/nginx.conf /etc/nginx/nginx.conf
COPY --from=build /app/out /usr/share/nginx/html
