@echo off
echo MSA 시스템 시작 중...

echo 1. Eureka Server 시작...
start "Eureka" cmd /c "gradlew :eureka-server:bootRun"
timeout /t 10

echo 2. User Service 시작...
start "User" cmd /c "gradlew :user-service:bootRun"
timeout /t 5

echo 3. Product Service 시작...
start "Product" cmd /c "gradlew :product-service:bootRun"
timeout /t 5

echo 4. Order Service 시작...
start "Order" cmd /c "gradlew :order-service:bootRun"
timeout /t 5

echo 5. API Gateway 시작...
start "Gateway" cmd /c "gradlew :api-gateway:bootRun"
timeout /t 5

echo 6. 프론트엔드 시작...
cd frontend
start "Frontend" cmd /c "npm start"

echo 모든 서비스가 시작되었습니다!
echo Eureka: http://localhost:8761
echo 메인 앱: http://localhost:3000
pause