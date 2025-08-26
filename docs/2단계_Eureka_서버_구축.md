# 2단계: Eureka 서버 구축 - 서비스 발견 시스템

## 📋 개요
Netflix Eureka를 사용하여 마이크로서비스 간의 서비스 발견(Service Discovery) 시스템을 구축합니다. 이는 MSA 아키텍처의 핵심 구성 요소입니다.

## 🎯 목표
- Eureka 서버 설정 및 실행
- 서비스 등록 및 발견 메커니즘 구현
- 대시보드를 통한 서비스 상태 모니터링

## 🏗️ Eureka Server 구현

### 1. 의존성 설정

#### `eureka-server/build.gradle`
```gradle
dependencies {
    implementation 'org.springframework.cloud:spring-cloud-starter-netflix-eureka-server'
    
    testImplementation 'org.springframework.boot:spring-boot-starter-test'
}
```

### 2. 메인 애플리케이션 클래스

#### `EurekaServerApplication.java`
```java
package com.eureka;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.netflix.eureka.server.EnableEurekaServer;

@SpringBootApplication
@EnableEurekaServer  // Eureka 서버 활성화
public class EurekaServerApplication {
    public static void main(String[] args) {
        SpringApplication.run(EurekaServerApplication.class, args);
    }
}
```

### 3. 애플리케이션 설정

#### `application.yml`
```yaml
server:
  port: 8761  # Eureka 서버 기본 포트

spring:
  application:
    name: eureka-server

eureka:
  client:
    # 자기 자신을 Eureka에 등록하지 않음
    register-with-eureka: false
    # 다른 Eureka 서버에서 서비스 정보를 가져오지 않음
    fetch-registry: false
    service-url:
      defaultZone: http://localhost:8761/eureka/
  server:
    # 개발 환경에서 빠른 응답을 위한 설정
    enable-self-preservation: false
    eviction-interval-timer-in-ms: 4000
```

## 🔧 핵심 설정 포인트

### 1. @EnableEurekaServer
- Spring Cloud에서 제공하는 어노테이션
- 해당 애플리케이션을 Eureka 서버로 동작하게 함
- 자동으로 서비스 등록/해제, 헬스체크 등의 기능 제공

### 2. Self Registration 비활성화
```yaml
eureka:
  client:
    register-with-eureka: false  # 자기 자신 등록 안함
    fetch-registry: false        # 레지스트리 조회 안함
```

### 3. 개발 환경 최적화 설정
```yaml
eureka:
  server:
    enable-self-preservation: false    # 자가 보호 모드 비활성화
    eviction-interval-timer-in-ms: 4000  # 4초마다 만료된 서비스 제거
```

## 📊 Eureka 대시보드

### 접속 정보
- **URL**: http://localhost:8761
- **기능**: 등록된 서비스 목록 및 상태 확인

### 대시보드에서 확인할 수 있는 정보
1. **Instances currently registered with Eureka**
   - 현재 등록된 서비스들의 목록
   - 각 서비스의 상태 (UP/DOWN)
   - 서비스별 인스턴스 정보

2. **General Info**
   - 환경 설정 정보
   - 메모리 사용량
   - 레지스트리 동기화 상태

3. **Instance Info**  
   - 각 서비스 인스턴스의 상세 정보
   - 헬스체크 URL
   - 메타데이터

## 🚀 실행 및 확인

### 1. 서비스 시작
```bash
# IntelliJ에서 EurekaServerApplication 실행
# 또는 터미널에서
gradlew :eureka-server:bootRun
```

### 2. 정상 시작 확인
콘솔에서 다음과 같은 메시지 확인:
```
Started EurekaServerApplication in 4.567 seconds
```

### 3. 대시보드 접속
브라우저에서 http://localhost:8761 접속하여 Eureka 대시보드 확인

## ⚠️ 트러블슈팅

### 1. 포트 충돌 문제
**증상**: `Port 8761 was already in use`
**해결책**: 
- 실행 중인 다른 프로세스 종료
- 또는 다른 포트 사용 (application.yml에서 server.port 변경)

### 2. Java 버전 호환성
**증상**: `Unsupported class file major version 66`
**해결책**: Java 17 사용 확인 (Java 22 사용 시 발생)

### 3. Self Preservation Mode
**현상**: 서비스가 종료되었는데도 대시보드에 계속 표시
**해결책**: `enable-self-preservation: false` 설정

## 🔄 서비스 발견 동작 원리

### 1. 서비스 등록 (Service Registration)
```
마이크로서비스 시작 → Eureka Server에 자신의 정보 등록
- 서비스명, IP, 포트, 헬스체크 URL 등
```

### 2. 서비스 발견 (Service Discovery)
```
클라이언트 → Eureka Server에서 서비스 목록 조회
→ 로드밸런싱을 통해 적절한 인스턴스 선택
```

### 3. 헬스체크 (Health Check)
```
Eureka Server → 주기적으로 각 서비스의 상태 확인
→ 응답 없는 서비스는 레지스트리에서 제거
```

## 🎯 다음 단계

3단계에서는 각 마이크로서비스를 Eureka Client로 설정하여 서비스 등록 및 발견 기능을 구현합니다:

1. **User Service**: Eureka Client 설정
2. **Product Service**: Eureka Client 설정  
3. **Order Service**: Eureka Client 설정
4. **API Gateway**: Eureka Client 설정 및 라우팅

Eureka Server가 정상적으로 동작하는 것이 확인되면, 다음 단계에서 각 마이크로서비스들이 이 서버에 등록되는 것을 확인할 수 있습니다.