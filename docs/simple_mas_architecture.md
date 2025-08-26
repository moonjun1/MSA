# 간단한 MSA 아키텍처 구조 (Spring Boot)

## 전체 시스템 구조

```
                    ┌─────────────────┐
                    │   Load Balancer │
                    │    (Nginx)      │
                    └─────────┬───────┘
                              │
                    ┌─────────▼───────┐
                    │   API Gateway   │
                    │ (Spring Gateway)│
                    └─────────┬───────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
┌───────▼───────┐   ┌─────────▼─────────┐   ┌───────▼───────┐
│ User Service  │   │ Product Service   │   │ Order Service │
│   (Port 8081) │   │   (Port 8082)     │   │  (Port 8083)  │
└───────┬───────┘   └─────────┬─────────┘   └───────┬───────┘
        │                     │                     │
        │            ┌────────▼────────┐            │
        │            │ Notification    │            │
        │            │   Service       │            │
        │            │  (Port 8084)    │            │
        │            └─────────────────┘            │
        │                     │                     │
        └─────────────────────┼─────────────────────┘
                              │
                    ┌─────────▼───────┐
                    │Service Discovery│
                    │    (Eureka)     │
                    └─────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                     Infrastructure                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │   Config    │  │   Message   │  │    Monitoring       │ │
│  │   Server    │  │   Queue     │  │  (Actuator/Logs)   │ │
│  │ (Spring     │  │ (RabbitMQ)  │  │                     │ │
│  │  Config)    │  │             │  │                     │ │
│  └─────────────┘  └─────────────┘  └─────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

## 서비스별 구조

### 1. API Gateway (Port 8080)
```
gateway-service/
├── src/main/java/
│   ├── GatewayApplication.java
│   ├── config/
│   │   ├── GatewayConfig.java
│   │   └── CorsConfig.java
│   └── filter/
│       ├── AuthenticationFilter.java
│       └── LoggingFilter.java
├── src/main/resources/
│   └── application.yml
└── pom.xml
```

### 2. User Service (Port 8081)
```
user-service/
├── src/main/java/
│   ├── UserServiceApplication.java
│   ├── controller/
│   │   └── UserController.java
│   ├── service/
│   │   └── UserService.java
│   ├── entity/
│   │   └── User.java
│   ├── repository/
│   │   └── UserRepository.java
│   └── dto/
│       ├── UserRequestDto.java
│       └── UserResponseDto.java
├── src/main/resources/
│   └── application.yml
└── pom.xml
```

### 3. Product Service (Port 8082)
```
product-service/
├── src/main/java/
│   ├── ProductServiceApplication.java
│   ├── controller/
│   │   └── ProductController.java
│   ├── service/
│   │   └── ProductService.java
│   ├── entity/
│   │   └── Product.java
│   ├── repository/
│   │   └── ProductRepository.java
│   └── client/
│       └── UserServiceClient.java (Feign)
└── pom.xml
```

### 4. Order Service (Port 8083)
```
order-service/
├── src/main/java/
│   ├── OrderServiceApplication.java
│   ├── controller/
│   │   └── OrderController.java
│   ├── service/
│   │   └── OrderService.java
│   ├── entity/
│   │   └── Order.java
│   ├── repository/
│   │   └── OrderRepository.java
│   ├── client/
│   │   ├── UserServiceClient.java
│   │   └── ProductServiceClient.java
│   └── event/
│       ├── OrderCreatedEvent.java
│       └── OrderEventPublisher.java
└── pom.xml
```

### 5. Service Discovery - Eureka Server (Port 8761)
```
eureka-server/
├── src/main/java/
│   └── EurekaServerApplication.java
├── src/main/resources/
│   └── application.yml
└── pom.xml
```

## 핵심 기술 스택

### 각 서비스 공통
- **Framework**: Spring Boot 3.x
- **Service Discovery**: Netflix Eureka
- **API Gateway**: Spring Cloud Gateway
- **Communication**: OpenFeign (서비스 간 호출)
- **Database**: H2 (개발) / MySQL (각 서비스별 독립 DB)
- **Message Queue**: RabbitMQ (비동기 통신)

### 개발/운영 도구
- **Config Management**: Spring Cloud Config
- **Monitoring**: Spring Boot Actuator
- **Build**: Maven
- **Java**: JDK 17+

## 서비스 간 통신 패턴

### 1. 동기 통신 (Feign Client)
```java
// UserServiceClient.java
@FeignClient(name = "user-service")
public interface UserServiceClient {
    @GetMapping("/users/{id}")
    UserDto getUser(@PathVariable Long id);
}
```

### 2. 비동기 통신 (Message Queue)
```java
// OrderEventPublisher.java
@Component
public class OrderEventPublisher {
    
    @Autowired
    private RabbitTemplate rabbitTemplate;
    
    public void publishOrderCreated(OrderCreatedEvent event) {
        rabbitTemplate.convertAndSend("order.exchange", 
                                    "order.created", event);
    }
}
```

## 데이터베이스 설계

### User Service DB
- users 테이블
- user_profiles 테이블

### Product Service DB  
- products 테이블
- categories 테이블

### Order Service DB
- orders 테이블
- order_items 테이블

## 설정 파일 예시

### API Gateway (application.yml)
```yaml
server:
  port: 8080

spring:
  cloud:
    gateway:
      routes:
        - id: user-service
          uri: lb://user-service
          predicates:
            - Path=/users/**
        - id: product-service
          uri: lb://product-service
          predicates:
            - Path=/products/**
        - id: order-service
          uri: lb://order-service
          predicates:
            - Path=/orders/**

eureka:
  client:
    service-url:
      defaultZone: http://localhost:8761/eureka
```

### 각 마이크로서비스 (application.yml)
```yaml
server:
  port: 8081  # 서비스마다 다른 포트

spring:
  application:
    name: user-service  # 서비스마다 다른 이름
  
  datasource:
    url: jdbc:h2:mem:userdb
    driver-class-name: org.h2.Driver
  
  jpa:
    hibernate:
      ddl-auto: create-drop

eureka:
  client:
    service-url:
      defaultZone: http://localhost:8761/eureka
```

## 구현 단계별 가이드

### 1단계: 기본 인프라 설정
1. Eureka Server 구축
2. API Gateway 설정
3. Config Server (선택사항)

### 2단계: 첫 번째 서비스 구현
1. User Service 구현
2. 기본 CRUD API 개발
3. Eureka 등록 확인

### 3단계: 서비스 간 통신
1. Product Service 구현
2. Feign Client로 User Service 호출
3. 서비스 디스커버리 테스트

### 4단계: 복잡한 비즈니스 로직
1. Order Service 구현
2. 여러 서비스 통합 호출
3. 트랜잭션 처리 (Saga 패턴)

### 5단계: 비동기 통신
1. RabbitMQ 설정
2. 이벤트 기반 통신 구현
3. 알림 서비스 추가

## 장점과 고려사항

### 장점
- **독립적 배포**: 각 서비스를 독립적으로 배포 가능
- **기술 다양성**: 서비스별로 다른 기술 스택 사용 가능
- **확장성**: 필요한 서비스만 스케일 아웃
- **장애 격리**: 한 서비스 장애가 전체에 영향 최소화

### 초보자 고려사항
- **복잡성**: 모놀리식보다 복잡함
- **네트워크 통신**: 서비스 간 네트워크 레이턴시
- **데이터 일관성**: 분산 트랜잭션 처리 필요
- **모니터링**: 여러 서비스 모니터링 필요

## Docker Compose로 전체 시스템 실행

### 1. 빌드 및 실행
```bash
# Windows 사용자
build.bat

# Linux/Mac 사용자
chmod +x build.sh
./build.sh

# Docker Compose로 전체 시스템 시작
docker-compose up --build
```

### 2. 서비스 확인
- **Eureka Dashboard**: http://localhost:8761
- **API Gateway**: http://localhost:8080
- **User Service**: http://localhost:8081 (또는 Gateway를 통해 http://localhost:8080/users)
- **Product Service**: http://localhost:8082 (또는 Gateway를 통해 http://localhost:8080/products)
- **RabbitMQ Management**: http://localhost:15672 (admin/admin)

### 3. Docker Compose 구성 요소
```yaml
# 주요 서비스들
services:
  eureka-server:     # 서비스 디스커버리 (8761)
  api-gateway:       # API 게이트웨이 (8080)
  user-service:      # 사용자 서비스 (8081)
  product-service:   # 상품 서비스 (8082)
  order-service:     # 주문 서비스 (8083)
  rabbitmq:          # 메시지 큐 (5672, 15672)
  mysql:             # 운영 DB (3306) - 선택사항
```

### 4. 개발 vs 운영 환경
```bash
# 개발 환경 (H2 DB 사용)
docker-compose up

# 운영 환경 (MySQL 포함)
docker-compose --profile production up
```

## 권장 시작 방법

1. **단순하게 시작**: User Service 하나로 시작
2. **점진적 분리**: 기능이 커지면 다른 서비스로 분리
3. **도구 활용**: Spring Boot Admin으로 모니터링
4. **테스트**: 각 서비스별 독립적인 테스트 작성

## 빠른 시작 가이드

### 1단계: 프로젝트 클론 및 빌드
```bash
git clone [your-repository-url]
cd MSA

# 모든 서비스 빌드
./build.sh  # or build.bat on Windows
```

### 2단계: Docker Compose로 시작
```bash
# 전체 MSA 시스템 시작
docker-compose up --build

# 백그라운드 실행
docker-compose up -d
```

### 3단계: API 테스트
```bash
# 사용자 생성
curl -X POST http://localhost:8080/users \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","name":"Test User","phone":"010-1234-5678"}'

# 사용자 조회
curl http://localhost:8080/users/1
```