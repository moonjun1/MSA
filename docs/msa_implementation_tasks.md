# MSA MVP 구현 태스크 목록

## Phase 1: 기반 인프라 구축 (1주차)

### 📋 Task 1.1: Eureka Server 구축
**소요시간**: 1일
- [ ] Eureka Server 프로젝트 생성
- [ ] `@EnableEurekaServer` 어노테이션 추가
- [ ] application.yml 설정
- [ ] 포트 8761에서 실행 및 대시보드 확인
- [ ] Git 저장소 초기 설정

**산출물**: eureka-server 모듈

---

### 📋 Task 1.2: User Service 구현 (첫 번째 마이크로서비스)
**소요시간**: 2-3일
- [ ] User Service 프로젝트 생성
- [ ] User Entity 모델 설계
  ```java
  // User, UserProfile 엔티티
  ```
- [ ] UserRepository (JPA) 구현
- [ ] UserService 비즈니스 로직 구현
- [ ] UserController REST API 구현
  - GET /users/{id}
  - POST /users
  - PUT /users/{id}
  - DELETE /users/{id}
- [ ] H2 데이터베이스 설정
- [ ] Eureka Client 설정으로 서비스 등록
- [ ] 포트 8081에서 실행 및 테스트

**산출물**: user-service 모듈

---

### 📋 Task 1.3: API Gateway 구축
**소요시간**: 1-2일
- [ ] Spring Cloud Gateway 프로젝트 생성
- [ ] Gateway 라우팅 규칙 설정
  ```yaml
  # User Service 라우팅: /users/** -> user-service
  ```
- [ ] CORS 설정
- [ ] 기본 필터 구현 (로깅)
- [ ] Eureka Client 설정
- [ ] 포트 8080에서 실행
- [ ] Gateway를 통한 User Service 호출 테스트

**산출물**: api-gateway 모듈

---

## Phase 2: 서비스 확장 (2주차)

### 📋 Task 2.1: Product Service 구현
**소요시간**: 2일
- [ ] Product Service 프로젝트 생성
- [ ] Product, Category Entity 설계
- [ ] ProductRepository 구현
- [ ] ProductService 구현
- [ ] ProductController REST API 구현
- [ ] 독립적인 H2 데이터베이스 설정
- [ ] Eureka 등록 및 Gateway 라우팅 추가
- [ ] 포트 8082에서 실행 및 테스트

**산출물**: product-service 모듈

---

### 📋 Task 2.2: 서비스 간 통신 구현 (Feign Client)
**소요시간**: 1일
- [ ] Product Service에 Feign Client 추가
- [ ] UserServiceClient 인터페이스 생성
- [ ] User 정보를 포함한 Product 조회 API 구현
- [ ] 서비스 간 통신 테스트
- [ ] 에러 핸들링 추가

**산출물**: 서비스 간 통신 기능

---

### 📋 Task 2.3: Order Service 구현
**소요시간**: 2-3일
- [ ] Order Service 프로젝트 생성
- [ ] Order, OrderItem Entity 설계
- [ ] OrderRepository 구현
- [ ] OrderService 비즈니스 로직 구현
  - 주문 생성시 User/Product 검증
- [ ] 여러 서비스 호출 구현
  ```java
  // UserServiceClient + ProductServiceClient
  ```
- [ ] OrderController REST API 구현
- [ ] 독립 데이터베이스 설정
- [ ] Eureka 등록 및 Gateway 라우팅

**산출물**: order-service 모듈

---

## Phase 3: 고급 기능 추가 (3주차)

### 📋 Task 3.1: 비동기 통신 구현 (Message Queue)
**소요시간**: 2일
- [ ] RabbitMQ 설치 및 설정
- [ ] Order Service에 메시지 발행 기능 추가
  ```java
  // 주문 생성시 "order.created" 이벤트 발행
  ```
- [ ] Notification Service 구현 (메시지 수신)
- [ ] 이벤트 기반 통신 테스트

**산출물**: 비동기 메시징 시스템

---

### 📋 Task 3.2: 설정 중앙화 (Config Server)
**소요시간**: 1일
- [ ] Spring Cloud Config Server 구현
- [ ] Git 저장소에 설정 파일 저장
- [ ] 각 서비스에 Config Client 설정 추가
- [ ] 동적 설정 변경 테스트

**산출물**: config-server 모듈

---

### 📋 Task 3.3: 모니터링 및 로깅
**소요시간**: 1일
- [ ] Spring Boot Actuator 각 서비스에 추가
- [ ] 헬스체크 엔드포인트 설정
- [ ] 로그 레벨 설정 및 로그 포맷 통일
- [ ] 간단한 모니터링 대시보드 (Spring Boot Admin)

**산출물**: 모니터링 시스템

---

## Phase 4: 테스트 및 문서화 (4주차)

### 📋 Task 4.1: 통합 테스트 작성
**소요시간**: 2일
- [ ] 각 서비스별 단위 테스트
- [ ] 서비스 간 통신 테스트
- [ ] API Gateway 통합 테스트
- [ ] 전체 시나리오 테스트 (사용자 등록 → 상품 조회 → 주문)

---

### 📋 Task 4.2: 문서화 및 배포 준비
**소요시간**: 1일
- [ ] API 문서 작성 (Swagger)
- [ ] README 파일 작성
- [ ] 실행 가이드 문서 작성
- [ ] Docker Compose 파일 작성 (선택사항)

---

## 우선순위별 구현 순서

### 🔴 High Priority (필수)
1. Eureka Server
2. User Service 
3. API Gateway
4. Product Service

### 🟡 Medium Priority (중요)
5. Order Service
6. Feign Client 통신
7. 기본 에러 핸들링

### 🟢 Low Priority (나중에)
8. Message Queue
9. Config Server  
10. 모니터링

## 예상 일정

- **Week 1**: Phase 1 완료 (기본 인프라 + User Service)
- **Week 2**: Phase 2 완료 (Product, Order Service + 통신)
- **Week 3**: Phase 3 완료 (고급 기능)
- **Week 4**: Phase 4 완료 (테스트 + 문서화)

**총 예상 기간**: 4주 (파트타임 기준)

## 💡 초보자 팁

1. **한 번에 하나씩**: 서비스를 하나씩 완성하고 다음으로
2. **테스트 필수**: 각 단계마다 반드시 동작 확인
3. **Git 관리**: 각 태스크마다 커밋하여 롤백 가능하게
4. **문제 해결**: 막히면 단순한 것부터 확인 (포트, URL 등)

어떤 태스크부터 시작해보고 싶으신가요?