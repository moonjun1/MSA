# 📚 MSA 시스템 개발 가이드 문서

완전한 마이크로서비스 아키텍처(MSA) 시스템을 처음부터 끝까지 구축하는 단계별 가이드입니다.

## 🎯 문서 개요

이 문서들은 실제 MSA 전자상거래 시스템 개발 과정을 7단계로 나누어 상세하게 설명합니다. 각 단계에서 실제로 겪은 문제점과 해결 과정까지 포함하여 실무에 바로 적용 가능한 내용을 담고 있습니다.

## 📋 단계별 가이드 목록

### [1단계: 프로젝트 초기 설정](./1단계_프로젝트_초기_설정.md)
- Gradle 멀티모듈 프로젝트 구조 생성
- Java 17 + Gradle 8.10 환경 설정
- 공통 의존성 및 빌드 설정
- **핵심 해결**: `-parameters` 컴파일 옵션으로 @PathVariable 문제 예방

### [2단계: Eureka 서버 구축](./2단계_Eureka_서버_구축.md) 
- Netflix Eureka를 활용한 서비스 발견 시스템
- 서비스 등록 및 헬스체크 메커니즘
- Eureka 대시보드를 통한 모니터링
- **핵심 기능**: 마이크로서비스 간 동적 서비스 발견

### [3단계: 마이크로서비스 개발](./3단계_마이크로서비스_개발.md)
- User Service: 사용자 관리 CRUD
- Product Service: 상품 관리 및 재고 시스템  
- Order Service: 주문 처리 및 서비스 간 통신
- **핵심 해결**: JSON 순환 참조 문제 해결, OpenFeign 서비스 통신

### [4단계: API Gateway 구축](./4단계_API_Gateway_구축.md)
- Spring Cloud Gateway를 활용한 단일 진입점
- 동적 라우팅 및 로드밸런싱
- CORS 설정으로 프론트엔드 통합
- **핵심 기능**: `lb://service-name` 방식의 자동 라우팅

### [5단계: React 프론트엔드 개발](./5단계_React_프론트엔드_개발.md)
- React 18 + Hooks 기반 현대적 UI
- 탭 기반 직관적 사용자 인터페이스  
- 실시간 장바구니 및 주문 시스템
- **핵심 기능**: API Gateway 연동, 반응형 디자인

### [6단계: 트러블슈팅 가이드](./6단계_트러블슈팅_가이드.md)
- 실제 개발 과정에서 발생한 주요 문제들
- 각 문제별 구체적 해결 방법
- 예방을 위한 베스트 프랙티스
- **실무 경험**: Java 버전 충돌, 서비스 발견 실패, JSON 직렬화 문제 등

### [7단계: 운영 배포 가이드](./7단계_운영_배포_가이드.md)
- Docker를 활용한 컨테이너화
- Prometheus + Grafana 모니터링
- 보안 강화 및 성능 최적화
- **운영 노하우**: 배포 스크립트, 헬스체크, 확장성 확보

## 🏗️ 전체 시스템 아키텍처

```
Frontend (React)     API Gateway         Eureka Server
    :3000         →      :8080          ←     :8761
                            │
           ┌────────────────┼────────────────┐
           ▼                ▼                ▼
     User Service    Product Service   Order Service
        :8081            :8082            :8083
                                            │
                                            ▼
                                    Product Service
                                      (OpenFeign)
```

## 🛠️ 기술 스택

### 백엔드
- **Gradle 8.10** (멀티모듈 빌드)
- **Java 17** (LTS 버전)
- **Spring Boot 3.2** (마이크로서비스 프레임워크)
- **Spring Cloud Gateway** (API 라우팅)
- **Netflix Eureka** (서비스 발견)
- **Spring Cloud OpenFeign** (서비스 간 통신)
- **H2 Database** (개발용 인메모리 DB)

### 프론트엔드
- **React 18** (최신 Hook 기반)
- **Axios** (HTTP 클라이언트)
- **CSS Grid & Flexbox** (반응형 레이아웃)

### 운영/배포
- **Docker & Docker Compose** (컨테이너화)
- **Prometheus + Grafana** (모니터링)
- **ELK Stack** (로깅)

## 🎯 주요 해결 문제들

### 1. @PathVariable 파라미터 인식 실패 ⚠️
**문제**: DELETE API 호출 시 500 에러 발생  
**해결**: `tasks.withType(JavaCompile) { options.compilerArgs += ['-parameters'] }`

### 2. JSON 순환 참조 무한 루프 ⚠️
**문제**: Order ↔ OrderItem 양방향 참조로 StackOverflowError  
**해결**: `@JsonManagedReference` / `@JsonBackReference` 사용

### 3. 서비스 발견 실패 ⚠️
**문제**: "No servers available for service" 에러  
**해결**: 올바른 서비스 실행 순서 및 Eureka 등록 시간 확보

### 4. Java 버전 호환성 문제 ⚠️
**문제**: Java 22와 Gradle 8.5 호환성 문제  
**해결**: Java 17 + Gradle 8.10 조합 사용

## 📊 실습 결과물

### 완성된 기능들
- ✅ **사용자 관리**: 등록, 조회, 삭제
- ✅ **상품 관리**: 등록, 조회, 삭제, 재고 관리
- ✅ **장바구니**: 추가, 수량 조절, 개별/전체 삭제  
- ✅ **주문 처리**: 주문 생성, 재고 자동 차감, 상태 관리
- ✅ **서비스 발견**: Eureka 기반 자동 서비스 등록/발견
- ✅ **API 게이트웨이**: 단일 진입점, 자동 라우팅, CORS 처리

### 확인 방법
1. **Eureka 대시보드**: http://localhost:8761
2. **메인 애플리케이션**: http://localhost:3000  
3. **API 직접 테스트**: http://localhost:8080/users, /products, /orders

## 🌟 핵심 학습 포인트

### 아키텍처 패턴
- **서비스 발견 패턴** (Service Discovery)
- **API 게이트웨이 패턴** (API Gateway)  
- **서비스 간 통신** (Inter-service Communication)
- **데이터베이스 per 서비스** (Database per Service)

### 실무 스킬
- Gradle 멀티모듈 구성 및 관리
- Spring Cloud 생태계 활용
- React와 백엔드 API 통합
- 마이크로서비스 간 데이터 일관성 보장
- 실시간 문제 해결 및 디버깅

## 🚀 확장 가능성

이 기본 시스템을 바탕으로 다음과 같은 기능들을 추가할 수 있습니다:

- 🔐 **JWT 인증 시스템**
- 📊 **분산 추적** (Zipkin)
- 🛡️ **Circuit Breaker** (Resilience4j)  
- 📝 **중앙화 로깅** (ELK Stack)
- 🔍 **API 문서화** (Swagger/OpenAPI)
- 📈 **메트릭 수집** (Micrometer)

## 💡 활용 방법

1. **학습용**: MSA 개념과 실제 구현 방법 이해
2. **프로토타입**: 실제 프로젝트의 기반 코드로 활용
3. **포트폴리오**: 완성도 높은 MSA 시스템 구축 경험 증명
4. **팀 프로젝트**: 협업을 위한 표준 아키텍처 템플릿

---

**이 문서들은 실제 개발 과정에서 겪은 모든 시행착오와 해결 과정을 담고 있어, MSA 시스템을 처음 구축하는 개발자들에게 실질적인 도움이 될 것입니다.** 🎯