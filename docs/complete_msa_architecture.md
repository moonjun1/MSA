# 완전한 MSA 시스템 아키텍처 가이드

## 🏗️ 시스템 개요

이 프로젝트는 **Spring Boot**와 **React**를 사용한 완전한 마이크로서비스 아키텍처(MSA) 시스템입니다. Gradle 기반의 멀티모듈 프로젝트로 구성되어 있으며, 서비스 발견, API 게이트웨이, 그리고 완전한 CRUD 기능을 제공합니다.

## 📋 시스템 구성 요소

### 백엔드 서비스
- **Eureka Server** (포트: 8761) - 서비스 발견 및 등록
- **API Gateway** (포트: 8080) - 요청 라우팅 및 CORS 처리
- **User Service** (포트: 8081) - 사용자 관리 CRUD
- **Product Service** (포트: 8082) - 상품 관리 CRUD
- **Order Service** (포트: 8083) - 주문 관리 및 서비스 간 통신

### 프론트엔드
- **React Application** (포트: 3000) - 탭 기반 사용자 인터페이스

## 🎯 핵심 기능

### 1. 사용자 관리 (User Service)
- ✅ 사용자 생성, 조회, 수정, 삭제
- ✅ H2 인메모리 데이터베이스
- ✅ RESTful API 엔드포인트

### 2. 상품 관리 (Product Service)
- ✅ 상품 CRUD 기능
- ✅ 재고 관리
- ✅ 카테고리별 검색
- ✅ 상품명 검색 기능

### 3. 주문 관리 (Order Service)
- ✅ 주문 생성 및 관리
- ✅ OpenFeign을 통한 Product Service 호출
- ✅ 재고 자동 차감
- ✅ 주문 상태 관리 (PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED)
- ✅ 주문 취소 시 재고 복구

### 4. 프론트엔드 기능
- ✅ 탭 기반 네비게이션 (사용자, 상품, 장바구니, 주문)
- ✅ 장바구니 기능
- ✅ 실시간 주문 처리
- ✅ 반응형 디자인

## 🔧 기술 스택

### 백엔드
- **Java 17** - JVM 언어
- **Gradle 8.10** - 빌드 도구
- **Spring Boot 3.2** - 프레임워크
- **Spring Cloud Gateway** - API 게이트웨이
- **Netflix Eureka** - 서비스 발견
- **Spring Cloud OpenFeign** - 서비스 간 통신
- **H2 Database** - 인메모리 데이터베이스
- **Spring Data JPA** - 데이터 접근 계층

### 프론트엔드
- **React 18** - UI 라이브러리
- **Axios** - HTTP 클라이언트
- **CSS3** - 스타일링 (Flexbox, Grid)

## 🚀 실행 방법

### 1. 전체 시스템 빌드
```bash
./gradlew build
```

### 2. 백엔드 서비스 실행 순서
```bash
# IntelliJ에서 다음 순서로 실행:
1️⃣ EurekaServerApplication (8761포트)
2️⃣ UserServiceApplication (8081포트)  
3️⃣ ProductServiceApplication (8082포트)
4️⃣ OrderServiceApplication (8083포트)
5️⃣ GatewayApplication (8080포트)
```

### 3. 프론트엔드 실행
```bash
cd frontend
npm install
npm start
```

## 📊 아키텍처 다이어그램

```
┌─────────────┐    ┌──────────────┐    ┌─────────────┐
│   Frontend  │───▶│ API Gateway  │───▶│   Eureka    │
│  (React)    │    │   (8080)     │    │   Server    │
│   :3000     │    │              │    │   (8761)    │
└─────────────┘    └──────────────┘    └─────────────┘
                           │
                    ┌──────┼──────┐
                    ▼      ▼      ▼
              ┌───────┐ ┌────────┐ ┌────────┐
              │ User  │ │Product │ │ Order  │
              │Service│ │Service │ │Service │
              │:8081  │ │ :8082  │ │ :8083  │
              └───────┘ └────────┘ └────────┘
                                       │
                                       ▼
                                 ┌────────┐
                                 │Product │
                                 │Service │
                                 │(Feign) │
                                 └────────┘
```

## 🌐 API 엔드포인트

### User Service (/users)
- `GET /users` - 모든 사용자 조회
- `GET /users/{id}` - 특정 사용자 조회
- `POST /users` - 사용자 생성
- `PUT /users/{id}` - 사용자 수정
- `DELETE /users/{id}` - 사용자 삭제

### Product Service (/products)
- `GET /products` - 모든 상품 조회
- `GET /products/{id}` - 특정 상품 조회
- `POST /products` - 상품 생성
- `PUT /products/{id}` - 상품 수정
- `DELETE /products/{id}` - 상품 삭제
- `GET /products/category/{category}` - 카테고리별 상품 조회
- `GET /products/search?name={name}` - 상품명 검색
- `PUT /products/{id}/stock` - 재고 수량 변경

### Order Service (/orders)
- `GET /orders` - 모든 주문 조회
- `GET /orders/{id}` - 특정 주문 조회
- `GET /orders/user/{userId}` - 사용자별 주문 조회
- `POST /orders` - 주문 생성
- `PUT /orders/{id}/status` - 주문 상태 변경
- `PUT /orders/{id}/cancel` - 주문 취소

## 🔒 주요 해결된 기술적 이슈

### 1. @PathVariable 파라미터 문제 해결
```gradle
tasks.withType(JavaCompile) {
    options.compilerArgs += ['-parameters']
}
```
- **문제**: DELETE API에서 @PathVariable 파라미터명 인식 실패
- **해결**: Gradle 컴파일 옵션에 `-parameters` 플래그 추가

### 2. Java 버전 호환성 문제 해결
```gradle
java {
    toolchain {
        languageVersion = JavaLanguageVersion.of(17)
    }
}
```
- **문제**: Java 22와 Gradle 8.5 간 호환성 문제
- **해결**: Java 17 사용 및 Gradle 8.10 업그레이드

### 3. 서비스 간 통신 구현
```java
@FeignClient(name = "product-service")
public interface ProductClient {
    @GetMapping("/products/{id}")
    ProductResponse getProduct(@PathVariable Long id);
}
```
- **구현**: OpenFeign을 사용한 선언적 HTTP 클라이언트

## 📈 확장 가능성

### 현재 구현된 패턴
- ✅ 서비스 발견 패턴 (Eureka)
- ✅ API 게이트웨이 패턴
- ✅ 서비스 간 통신 패턴 (OpenFeign)
- ✅ 데이터베이스 per 서비스 패턴

### 향후 확장 가능한 패턴
- 🔄 Circuit Breaker 패턴 (Resilience4j)
- 🔄 분산 로깅 (ELK Stack)
- 🔄 모니터링 (Prometheus + Grafana)
- 🔄 보안 (JWT, OAuth2)
- 🔄 메시지 큐 (RabbitMQ, Kafka)

## 🧪 테스트

### 백엔드 테스트
1. **Eureka 대시보드**: http://localhost:8761
2. **API 테스트**: http://localhost:8080/users, /products, /orders
3. **H2 콘솔**: 각 서비스별 http://localhost:808x/h2-console

### 프론트엔드 테스트
1. **전체 기능**: http://localhost:3000
2. **탭별 기능 테스트**:
   - 사용자 CRUD
   - 상품 CRUD 및 장바구니 추가
   - 장바구니에서 주문 생성
   - 주문 목록 확인

## 📝 개발 노트

### 프로젝트 구조의 장점
1. **모듈화**: 각 서비스가 독립적으로 배포 가능
2. **확장성**: 새로운 서비스 추가 용이
3. **유지보수성**: 서비스별 독립적 개발 및 테스트
4. **기술적 다양성**: 서비스별 다른 기술 스택 적용 가능

### 학습 포인트
1. **Gradle 멀티모듈 구성법**
2. **Spring Cloud 생태계 활용법**
3. **마이크로서비스 간 통신 패턴**
4. **React 기반 SPA와 MSA 백엔드 통합**

이 프로젝트는 현대적인 마이크로서비스 아키텍처의 핵심 개념들을 실제 구현하여 학습할 수 있는 완전한 예제입니다.