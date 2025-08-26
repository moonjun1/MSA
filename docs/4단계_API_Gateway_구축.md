# 4단계: API Gateway 구축 - 통합 진입점

## 📋 개요
Spring Cloud Gateway를 사용하여 모든 마이크로서비스에 대한 단일 진입점을 제공합니다. 클라이언트는 하나의 엔드포인트만 알면 되고, Gateway가 적절한 서비스로 요청을 라우팅합니다.

## 🎯 목표
- 단일 진입점 제공 (Single Entry Point)
- 동적 라우팅 및 로드밸런싱
- CORS 설정을 통한 프론트엔드 통합
- 서비스 발견 기반 자동 라우팅

## 🏗️ API Gateway 구현

### 1. 의존성 설정

#### `api-gateway/build.gradle`
```gradle
dependencies {
    implementation 'org.springframework.cloud:spring-cloud-starter-gateway'
    implementation 'org.springframework.cloud:spring-cloud-starter-netflix-eureka-client'
    
    testImplementation 'org.springframework.boot:spring-boot-starter-test'
}
```

### 2. 메인 애플리케이션 클래스

#### `GatewayApplication.java`
```java
package com.gateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication
@EnableDiscoveryClient  // Eureka Client 활성화
public class GatewayApplication {
    public static void main(String[] args) {
        SpringApplication.run(GatewayApplication.class, args);
    }
}
```

### 3. Gateway 설정

#### `application.yml`
```yaml
server:
  port: 8080  # Gateway 포트

spring:
  application:
    name: api-gateway
  cloud:
    gateway:
      routes:
        # User Service 라우팅
        - id: user-service
          uri: lb://user-service  # 로드밸런서를 통한 동적 라우팅
          predicates:
            - Path=/users/**
            
        # Product Service 라우팅  
        - id: product-service
          uri: lb://product-service
          predicates:
            - Path=/products/**
            
        # Order Service 라우팅
        - id: order-service
          uri: lb://order-service
          predicates:
            - Path=/orders/**
            
      # 전역 CORS 설정
      globalcors:
        cors-configurations:
          '[/**]':
            allowed-origins: "*"
            allowed-methods: "*" 
            allowed-headers: "*"

eureka:
  client:
    service-url:
      defaultZone: http://localhost:8761/eureka/
```

## 🔧 핵심 설정 포인트

### 1. 로드밸런서 기반 라우팅
```yaml
uri: lb://service-name
```
- `lb://`: Load Balancer 프로토콜 사용
- Eureka에서 서비스 인스턴스 목록을 가져와 자동 로드밸런싱
- 서비스가 여러 인스턴스로 실행될 때 자동 분산

### 2. Path 기반 라우팅
```yaml
predicates:
  - Path=/users/**
```
- 요청 경로에 따라 적절한 서비스로 라우팅
- `/**`: 하위 모든 경로 포함

### 3. 전역 CORS 설정
```yaml
globalcors:
  cors-configurations:
    '[/**]':
      allowed-origins: "*"
      allowed-methods: "*"
      allowed-headers: "*"
```
- 모든 경로(`[/**]`)에 대해 CORS 허용
- React 프론트엔드와의 통신을 위해 필수

## 🔄 라우팅 동작 원리

### 1. 요청 흐름
```
클라이언트 → API Gateway (8080) → 적절한 마이크로서비스
http://localhost:8080/users/1 → User Service (8081)
http://localhost:8080/products/1 → Product Service (8082)
http://localhost:8080/orders/1 → Order Service (8083)
```

### 2. 서비스 발견 과정
```
1. 클라이언트가 Gateway에 요청
2. Gateway가 요청 경로 분석 (/users/**, /products/**, /orders/**)
3. Eureka Server에서 해당 서비스 인스턴스 목록 조회
4. 로드밸런싱 알고리즘으로 인스턴스 선택
5. 선택된 인스턴스로 요청 전달
6. 응답을 클라이언트에게 반환
```

### 3. 로드밸런싱
- **기본 알고리즘**: Round Robin
- **동작**: 여러 인스턴스가 있을 경우 순차적으로 분배
- **장애 처리**: 응답하지 않는 인스턴스는 자동 제외

## 📊 Gateway 모니터링

### 1. Actuator 엔드포인트 (선택사항)
Gateway 상태 모니터링을 위해 Actuator 추가:

#### 의존성 추가
```gradle
implementation 'org.springframework.boot:spring-boot-starter-actuator'
```

#### 설정 추가
```yaml
management:
  endpoints:
    web:
      exposure:
        include: health,info,gateway
```

### 2. 확인 가능한 정보
- **Health Check**: http://localhost:8080/actuator/health
- **Gateway Routes**: http://localhost:8080/actuator/gateway/routes
- **Route Filters**: 각 라우트에 적용된 필터 정보

## 🛡️ 보안 및 필터링 (고급)

### 1. 사전/사후 필터
Gateway에서 요청/응답을 가로채어 추가 처리 가능:

```yaml
spring:
  cloud:
    gateway:
      routes:
        - id: user-service
          uri: lb://user-service
          predicates:
            - Path=/users/**
          filters:
            - AddRequestHeader=X-Request-Source, Gateway
            - AddResponseHeader=X-Response-Source, User-Service
```

### 2. Rate Limiting (속도 제한)
```yaml
filters:
  - name: RequestRateLimiter
    args:
      redis-rate-limiter.replenish-rate: 10
      redis-rate-limiter.burst-capacity: 20
```

## ⚠️ 트러블슈팅

### 1. 서비스 연결 실패
**증상**: `No servers available for service`
**원인**: 해당 서비스가 Eureka에 등록되지 않음
**해결책**: 
1. Eureka 대시보드(http://localhost:8761)에서 서비스 등록 확인
2. 서비스 재시작 및 등록 시간 대기

### 2. CORS 에러
**증상**: 브라우저에서 `CORS policy` 에러
**해결책**: `globalcors` 설정 확인 및 `allowed-origins` 설정

### 3. 라우팅 실패
**증상**: 404 Not Found 또는 503 Service Unavailable
**해결책**: 
1. Path 패턴 확인 (`/users/**` vs `/user/**`)
2. 서비스명 확인 (`user-service` vs `userservice`)

## 🔍 Gateway 테스트

### 1. 직접 테스트
```bash
# User Service 테스트
curl http://localhost:8080/users

# Product Service 테스트  
curl http://localhost:8080/products

# Order Service 테스트
curl http://localhost:8080/orders
```

### 2. 라우팅 확인
```bash
# Gateway Actuator로 라우트 정보 확인
curl http://localhost:8080/actuator/gateway/routes
```

## 🌐 프론트엔드 통합

### React proxy 설정 (package.json)
```json
{
  "proxy": "http://localhost:8080"
}
```

### API 호출 예시
```javascript
// 프론트엔드에서 API 호출
axios.get('/users')        // → Gateway → User Service
axios.get('/products')     // → Gateway → Product Service  
axios.post('/orders', data) // → Gateway → Order Service
```

## 🚀 다음 단계

5단계에서는 React 기반의 프론트엔드를 개발하여 전체 MSA 시스템을 완성합니다:

1. **UI 컴포넌트 개발**: 사용자/상품/주문 관리 화면
2. **상태 관리**: React Hooks를 활용한 클라이언트 상태 관리
3. **API 통합**: Gateway를 통한 백엔드 통신
4. **사용자 경험**: 직관적인 UI/UX 구현

API Gateway는 MSA의 핵심 구성 요소로, 복잡한 마이크로서비스 아키텍처를 클라이언트에게는 단순한 단일 인터페이스로 제공하는 역할을 합니다.