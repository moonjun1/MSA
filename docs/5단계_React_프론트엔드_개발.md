# 5단계: React 프론트엔드 개발 - 사용자 인터페이스

## 📋 개요
React 18을 사용하여 MSA 백엔드와 통합되는 현대적인 웹 애플리케이션을 개발합니다. 탭 기반의 직관적인 UI를 통해 사용자 관리, 상품 관리, 장바구니, 주문 기능을 제공합니다.

## 🎯 목표
- 탭 기반의 직관적인 사용자 인터페이스
- API Gateway를 통한 백엔드 통신
- 실시간 장바구니 및 주문 처리
- 반응형 디자인으로 모든 디바이스 지원

## 🚀 프로젝트 초기 설정

### 1. React 프로젝트 생성
```bash
cd MSA
npx create-react-app frontend
cd frontend
npm install axios  # HTTP 클라이언트
```

### 2. 프로젝트 구조
```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── App.js          # 메인 컴포넌트
│   ├── App.css         # 스타일링
│   └── index.js        # 애플리케이션 진입점
└── package.json
```

### 3. API Gateway 연동 설정

#### `package.json`에 proxy 설정 추가
```json
{
  "name": "msa-frontend",
  "version": "0.1.0",
  "proxy": "http://localhost:8080",
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-scripts": "5.0.1",
    "axios": "^1.6.0"
  }
}
```

## 🎨 메인 컴포넌트 구현

### 1. App.js 핵심 구조

#### 상태 관리
```javascript
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  // 탭 관리
  const [activeTab, setActiveTab] = useState('users');
  
  // 데이터 상태
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState([]);
  
  // 폼 상태
  const [newUser, setNewUser] = useState({
    name: '', email: '', phone: ''
  });
  const [newProduct, setNewProduct] = useState({
    name: '', description: '', price: '', stock: '', category: ''
  });
  
  // UI 상태
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
}
```

### 2. API 통신 함수들

#### 데이터 조회 함수
```javascript
// 사용자 목록 조회
const fetchUsers = async () => {
  try {
    setLoading(true);
    const response = await axios.get('/users');
    setUsers(response.data);
  } catch (error) {
    console.error('Error fetching users:', error);
    setMessage('사용자 목록을 불러오는 데 실패했습니다.');
  } finally {
    setLoading(false);
  }
};

// 상품 목록 조회
const fetchProducts = async () => {
  try {
    setLoading(true);
    const response = await axios.get('/products');
    setProducts(response.data);
  } catch (error) {
    setMessage('상품 목록을 불러오는 데 실패했습니다.');
  } finally {
    setLoading(false);
  }
};

// 주문 목록 조회  
const fetchOrders = async () => {
  try {
    setLoading(true);
    const response = await axios.get('/orders');
    setOrders(response.data);
  } catch (error) {
    setMessage('주문 목록을 불러오는 데 실패했습니다.');
  } finally {
    setLoading(false);
  }
};
```

#### 데이터 조작 함수
```javascript
// 사용자 추가
const handleUserSubmit = async (e) => {
  e.preventDefault();
  try {
    setLoading(true);
    await axios.post('/users', newUser);
    setNewUser({ name: '', email: '', phone: '' });
    setMessage('사용자가 성공적으로 추가되었습니다!');
    fetchUsers();
  } catch (error) {
    setMessage('사용자 추가에 실패했습니다.');
  } finally {
    setLoading(false);
  }
};

// 상품 추가
const handleProductSubmit = async (e) => {
  e.preventDefault();
  try {
    setLoading(true);
    await axios.post('/products', {
      ...newProduct,
      price: parseFloat(newProduct.price),
      stock: parseInt(newProduct.stock)
    });
    setNewProduct({ name: '', description: '', price: '', stock: '', category: '' });
    setMessage('상품이 성공적으로 추가되었습니다!');
    fetchProducts();
  } catch (error) {
    setMessage('상품 추가에 실패했습니다.');
  } finally {
    setLoading(false);
  }
};
```

### 3. 장바구니 관리 시스템

#### 장바구니 추가/제거
```javascript
// 장바구니에 추가
const addToCart = (product) => {
  const existingItem = cart.find(item => item.id === product.id);
  if (existingItem) {
    setCart(cart.map(item => 
      item.id === product.id 
        ? { ...item, quantity: item.quantity + 1 }
        : item
    ));
  } else {
    setCart([...cart, { ...product, quantity: 1 }]);
  }
  setMessage(`${product.name}이(가) 장바구니에 추가되었습니다!`);
};

// 장바구니에서 제거
const removeFromCart = (productId) => {
  const item = cart.find(item => item.id === productId);
  setCart(cart.filter(item => item.id !== productId));
  setMessage(`${item?.name || '상품'}이(가) 장바구니에서 제거되었습니다.`);
};

// 수량 변경
const updateCartQuantity = (productId, newQuantity) => {
  if (newQuantity <= 0) {
    removeFromCart(productId);
    return;
  }
  
  setCart(cart.map(item => 
    item.id === productId 
      ? { ...item, quantity: newQuantity }
      : item
  ));
};
```

### 4. 주문 처리

#### 주문 생성
```javascript
const createOrder = async () => {
  if (cart.length === 0 || users.length === 0) {
    setMessage('장바구니가 비어있거나 사용자가 없습니다.');
    return;
  }
  
  try {
    setLoading(true);
    const orderRequest = {
      userId: users[0].id, // 첫 번째 사용자로 주문
      items: cart.map(item => ({
        productId: item.id,
        quantity: item.quantity
      }))
    };
    
    await axios.post('/orders', orderRequest);
    setCart([]);
    setMessage('주문이 성공적으로 생성되었습니다!');
    fetchOrders();
  } catch (error) {
    setMessage('주문 생성에 실패했습니다.');
  } finally {
    setLoading(false);
  }
};
```

## 🎨 사용자 인터페이스 구현

### 1. 탭 네비게이션

#### 헤더 및 탭
```javascript
return (
  <div className="App">
    <header className="App-header">
      <h1>🏗️ MSA Demo Application</h1>
      <p>Spring Boot Microservices + React Frontend</p>
      
      <nav className="tab-nav">
        <button 
          className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          👤 사용자
        </button>
        <button 
          className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
          onClick={() => setActiveTab('products')}
        >
          📦 상품
        </button>
        <button 
          className={`tab-btn ${activeTab === 'cart' ? 'active' : ''}`}
          onClick={() => setActiveTab('cart')}
        >
          🛒 장바구니 ({cart.length})
        </button>
        <button 
          className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          📋 주문
        </button>
      </nav>
    </header>
    
    <main className="App-main">
      {message && (
        <div className={`message ${message.includes('성공') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}
      
      {renderTabContent()}
    </main>
  </div>
);
```

### 2. 동적 컨텐츠 렌더링

#### 탭별 컨텐츠
```javascript
const renderTabContent = () => {
  switch (activeTab) {
    case 'users':
      return (
        <>
          <section className="form-section">
            <h2>👤 새 사용자 추가</h2>
            <form onSubmit={handleUserSubmit} className="form">
              {/* 사용자 입력 폼 */}
            </form>
          </section>
          
          <section className="list-section">
            <h2>📋 사용자 목록</h2>
            <div className="grid">
              {users.map(user => (
                <div key={user.id} className="card">
                  {/* 사용자 카드 */}
                </div>
              ))}
            </div>
          </section>
        </>
      );
      
    case 'products':
      return (
        <>
          {/* 상품 관리 UI */}
        </>
      );
      
    case 'cart':
      return (
        <section className="cart-section">
          <h2>🛒 장바구니 ({cart.length})</h2>
          {cart.length === 0 ? (
            <div className="no-items">장바구니가 비어있습니다.</div>
          ) : (
            <>
              <div className="cart-items">
                {cart.map(item => (
                  <div key={item.id} className="cart-item">
                    {/* 장바구니 아이템 */}
                    <div className="quantity-controls">
                      <button onClick={() => updateCartQuantity(item.id, item.quantity - 1)}>-</button>
                      <span>수량: {item.quantity}</span>
                      <button onClick={() => updateCartQuantity(item.id, item.quantity + 1)}>+</button>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="cart-total">
                <h3>총 금액: ₩{cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)?.toLocaleString()}</h3>
                <button onClick={createOrder}>주문하기</button>
              </div>
            </>
          )}
        </section>
      );
      
    case 'orders':
      return (
        <section className="list-section">
          <h2>📋 주문 목록</h2>
          {/* 주문 목록 UI */}
        </section>
      );
      
    default:
      return null;
  }
};
```

## 🎨 스타일링 (App.css)

### 1. 기본 레이아웃
```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
  background-color: #f5f5f5;
  color: #333;
}

.App {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}
```

### 2. 헤더 및 탭 스타일
```css
.App-header {
  text-align: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 40px;
  border-radius: 12px;
  margin-bottom: 30px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
}

.tab-nav {
  display: flex;
  gap: 10px;
  margin-top: 20px;
  flex-wrap: wrap;
  justify-content: center;
}

.tab-btn {
  padding: 12px 24px;
  background: rgba(255,255,255,0.2);
  color: white;
  border: 2px solid rgba(255,255,255,0.3);
  border-radius: 25px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.tab-btn.active {
  background: white;
  color: #667eea;
  border-color: white;
}
```

### 3. 반응형 디자인
```css
@media (max-width: 768px) {
  .App {
    padding: 10px;
  }
  
  .tab-btn {
    padding: 10px 16px;
    font-size: 14px;
  }
  
  .grid {
    grid-template-columns: 1fr;
  }
  
  .cart-item {
    flex-direction: column;
    align-items: flex-start;
  }
}
```

## 🔄 생명주기 및 상태 관리

### 1. 데이터 로딩
```javascript
useEffect(() => {
  if (activeTab === 'users') {
    fetchUsers();
  } else if (activeTab === 'products') {
    fetchProducts();
  } else if (activeTab === 'orders') {
    fetchOrders();
  }
}, [activeTab]);
```

### 2. 메시지 자동 제거
```javascript
useEffect(() => {
  if (message) {
    const timer = setTimeout(() => setMessage(''), 3000);
    return () => clearTimeout(timer);
  }
}, [message]);
```

## ⚠️ 주요 해결된 문제들

### 1. CORS 이슈
- **해결**: API Gateway에서 전역 CORS 설정
- **효과**: 프론트엔드와 백엔드 간 원활한 통신

### 2. 프록시 설정
- **설정**: package.json에 `"proxy": "http://localhost:8080"`
- **효과**: 개발 시 CORS 문제 없이 API 호출 가능

### 3. 상태 동기화
- **해결**: 탭 변경 시 자동 데이터 새로고침
- **효과**: 항상 최신 데이터 표시

## 🚀 사용자 경험 특징

### 1. 직관적인 인터페이스
- 이모지를 활용한 탭 구분
- 명확한 버튼 텍스트 및 색상 구분
- 로딩 상태 표시

### 2. 실시간 피드백
- 성공/실패 메시지 즉시 표시
- 3초 후 자동 메시지 제거
- 로딩 중 버튼 비활성화

### 3. 반응형 디자인
- 데스크톱: 그리드 레이아웃
- 태블릿: 적응형 컬럼
- 모바일: 단일 컬럼

## 🎯 완성된 기능들

1. **👤 사용자 관리**: 등록, 조회, 삭제
2. **📦 상품 관리**: 등록, 조회, 삭제, 장바구니 추가
3. **🛒 장바구니**: 추가, 수량 조절, 개별/전체 삭제
4. **📋 주문 처리**: 주문 생성, 목록 조회, 재고 자동 차감

이로써 완전한 MSA 전자상거래 시스템이 완성되었습니다! 사용자는 직관적인 웹 인터페이스를 통해 모든 기능을 쉽게 사용할 수 있습니다.