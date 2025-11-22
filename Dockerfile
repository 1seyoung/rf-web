# ============================
# 1. Nginx 기반 정적 파일 서빙
# ============================
FROM nginx:stable-alpine

# Nginx 기본 HTML 경로
WORKDIR /usr/share/nginx/html

# 현재 폴더(web/)의 모든 정적 파일을 Nginx html로 복사
COPY . .

# 포트 노출
EXPOSE 80

# Nginx 실행
CMD ["nginx", "-g", "daemon off;"]