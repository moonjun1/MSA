import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  // 인증 관련 상태
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' 또는 'signup'
  const [authData, setAuthData] = useState({
    username: '',
    password: '',
    name: '',
    email: '',
    phone: ''
  });
  
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState([]);
  
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    phone: ''
  });
  
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    category: '',
    image: null
  });
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentInfo, setPaymentInfo] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardHolder: ''
  });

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
      console.error('Error fetching products:', error);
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
      console.error('Error fetching orders:', error);
      setMessage('주문 목록을 불러오는 데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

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
      console.error('Error adding user:', error);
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
      console.error('Error adding product:', error);
      setMessage('상품 추가에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // 사용자 삭제
  const handleUserDelete = async (id) => {
    if (window.confirm('정말로 이 사용자를 삭제하시겠습니까?')) {
      try {
        setLoading(true);
        await axios.delete(`/users/${id}`);
        setMessage('사용자가 성공적으로 삭제되었습니다!');
        fetchUsers();
      } catch (error) {
        console.error('Error deleting user:', error);
        setMessage('사용자 삭제에 실패했습니다.');
      } finally {
        setLoading(false);
      }
    }
  };

  // 상품 삭제
  const handleProductDelete = async (id) => {
    if (window.confirm('정말로 이 상품을 삭제하시겠습니까?')) {
      try {
        setLoading(true);
        await axios.delete(`/products/${id}`);
        setMessage('상품이 성공적으로 삭제되었습니다!');
        fetchProducts();
      } catch (error) {
        console.error('Error deleting product:', error);
        setMessage('상품 삭제에 실패했습니다.');
      } finally {
        setLoading(false);
      }
    }
  };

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

  // 장바구니에서 상품 제거
  const removeFromCart = (productId) => {
    const item = cart.find(item => item.id === productId);
    setCart(cart.filter(item => item.id !== productId));
    setMessage(`${item?.name || '상품'}이(가) 장바구니에서 제거되었습니다.`);
  };

  // 장바구니 수량 변경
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

  // 장바구니 전체 비우기
  const clearCart = () => {
    if (window.confirm('장바구니를 모두 비우시겠습니까?')) {
      setCart([]);
      setMessage('장바구니가 비워졌습니다.');
    }
  };

  // 다크 모드 토글
  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  // 이미지 업로드 처리
  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewProduct({...newProduct, image: reader.result});
      };
      reader.readAsDataURL(file);
    }
  };

  // 결제 모달 열기
  const openPaymentModal = () => {
    if (cart.length === 0) {
      setMessage('장바구니가 비어있습니다.');
      return;
    }
    setShowPaymentModal(true);
  };

  // 결제 처리
  const processPayment = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // 결제 시뮬레이션 (3초 대기)
    setTimeout(() => {
      setShowPaymentModal(false);
      setPaymentInfo({ cardNumber: '', expiryDate: '', cvv: '', cardHolder: '' });
      createOrder(); // 실제 주문 생성
      setLoading(false);
      setMessage('🎉 결제가 완료되었습니다! 주문이 성공적으로 접수되었습니다.');
    }, 3000);
  };

  // 인증 관련 함수들
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const response = await axios.post('/auth/login', {
        username: authData.username,
        password: authData.password
      });
      
      const { token, username, name, email, role, userId } = response.data;
      
      // 토큰을 localStorage에 저장
      localStorage.setItem('token', token);
      
      // axios 기본 헤더에 토큰 설정
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      setCurrentUser({ userId, username, name, email, role });
      setIsAuthenticated(true);
      setShowAuthModal(false);
      setAuthData({ username: '', password: '', name: '', email: '', phone: '' });
      setMessage(`🎉 환영합니다, ${name}님!`);
      
    } catch (error) {
      console.error('Login error:', error);
      setMessage('로그인에 실패했습니다: ' + (error.response?.data || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const response = await axios.post('/auth/signup', authData);
      
      const { token, username, name, email, role, userId } = response.data;
      
      // 토큰을 localStorage에 저장
      localStorage.setItem('token', token);
      
      // axios 기본 헤더에 토큰 설정
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      setCurrentUser({ userId, username, name, email, role });
      setIsAuthenticated(true);
      setShowAuthModal(false);
      setAuthData({ username: '', password: '', name: '', email: '', phone: '' });
      setMessage(`🎉 회원가입 완료! 환영합니다, ${name}님!`);
      
    } catch (error) {
      console.error('Signup error:', error);
      setMessage('회원가입에 실패했습니다: ' + (error.response?.data || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setCurrentUser(null);
    setIsAuthenticated(false);
    setCart([]);
    setMessage('로그아웃되었습니다.');
  };

  // 앱 시작 시 토큰 확인
  const checkAuthStatus = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      try {
        const response = await axios.get('/auth/validate');
        const { username, name, email, role, userId } = response.data;
        setCurrentUser({ userId, username, name, email, role });
        setIsAuthenticated(true);
      } catch (error) {
        console.error('Token validation failed:', error);
        localStorage.removeItem('token');
        delete axios.defaults.headers.common['Authorization'];
      }
    }
  };

  // 주문 생성
  const createOrder = async () => {
    if (!isAuthenticated) {
      setMessage('주문하려면 로그인이 필요합니다.');
      setShowAuthModal(true);
      return;
    }
    
    if (cart.length === 0) {
      setMessage('장바구니가 비어있습니다.');
      return;
    }
    
    try {
      setLoading(true);
      const orderRequest = {
        userId: currentUser.userId, // 현재 인증된 사용자로 주문
        items: cart.map(item => ({
          productId: item.id,
          quantity: item.quantity
        }))
      };
      
      console.log('Order Request:', orderRequest);
      console.log('Current User:', currentUser);
      console.log('Cart:', cart);
      
      await axios.post('/orders', orderRequest);
      setCart([]);
      setMessage('주문이 성공적으로 생성되었습니다!');
      fetchOrders();
    } catch (error) {
      console.error('Error creating order:', error);
      if (error.response?.status === 401) {
        setMessage('인증이 만료되었습니다. 다시 로그인해주세요.');
        handleLogout();
      } else {
        setMessage('주문 생성에 실패했습니다.');
      }
    } finally {
      setLoading(false);
    }
  };

  // 앱 시작 시 인증 상태 확인
  useEffect(() => {
    checkAuthStatus();
  }, []);

  useEffect(() => {
    if (activeTab === 'users') {
      fetchUsers();
    } else if (activeTab === 'products') {
      fetchProducts();
    } else if (activeTab === 'orders') {
      fetchOrders();
    }
  }, [activeTab]);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  // 다크모드 설정
  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [isDarkMode]);

  // 로딩 스켈레톤 컴포넌트
  const LoadingSkeleton = ({ count = 3 }) => {
    return (
      <div className="grid">
        {[...Array(count)].map((_, index) => (
          <div key={index} className="skeleton-card">
            <div className="skeleton-header"></div>
            <div className="skeleton-line"></div>
            <div className="skeleton-line short"></div>
            <div className="skeleton-footer"></div>
          </div>
        ))}
      </div>
    );
  };

  // 결제 모달 컴포넌트
  const PaymentModal = () => {
    if (!showPaymentModal) return null;

    return (
      <div className="modal-overlay" onClick={() => setShowPaymentModal(false)}>
        <div className="payment-modal" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h2>💳 E-MART PAY 결제</h2>
            <button className="modal-close" onClick={() => setShowPaymentModal(false)}>×</button>
          </div>
          
          <div className="payment-summary">
            <h3>주문 요약</h3>
            <div className="payment-items">
              {cart.map(item => (
                <div key={item.id} className="payment-item">
                  <span>{item.name}</span>
                  <span>₩{(item.price * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>
            <div className="payment-total">
              <strong>총 결제금액: ₩{cart.reduce((sum, item) => sum + (item.price * item.quantity), 0).toLocaleString()}</strong>
            </div>
          </div>

          <form onSubmit={processPayment} className="payment-form">
            <div className="form-group">
              <label>카드번호</label>
              <input
                type="text"
                placeholder="1234-5678-9012-3456"
                value={paymentInfo.cardNumber}
                onChange={(e) => setPaymentInfo({...paymentInfo, cardNumber: e.target.value})}
                maxLength="19"
                required
              />
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>유효기간</label>
                <input
                  type="text"
                  placeholder="MM/YY"
                  value={paymentInfo.expiryDate}
                  onChange={(e) => setPaymentInfo({...paymentInfo, expiryDate: e.target.value})}
                  maxLength="5"
                  required
                />
              </div>
              <div className="form-group">
                <label>CVV</label>
                <input
                  type="text"
                  placeholder="123"
                  value={paymentInfo.cvv}
                  onChange={(e) => setPaymentInfo({...paymentInfo, cvv: e.target.value})}
                  maxLength="3"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>카드소유자명</label>
              <input
                type="text"
                placeholder="홍길동"
                value={paymentInfo.cardHolder}
                onChange={(e) => setPaymentInfo({...paymentInfo, cardHolder: e.target.value})}
                required
              />
            </div>

            <button type="submit" className="payment-submit-btn" disabled={loading}>
              {loading ? '💳 결제 처리 중...' : '💳 결제하기'}
            </button>
          </form>
        </div>
      </div>
    );
  };

  // 인증 모달 컴포넌트
  const AuthModal = () => {
    if (!showAuthModal) return null;

    return (
      <div className="payment-modal-overlay" onClick={() => setShowAuthModal(false)}>
        <div className="payment-modal auth-modal" onClick={(e) => e.stopPropagation()}>
          <div className="auth-header">
            <h3>{authMode === 'login' ? '🔐 로그인' : '👤 회원가입'}</h3>
            <button className="modal-close" onClick={() => setShowAuthModal(false)}>×</button>
          </div>
          
          <form onSubmit={authMode === 'login' ? handleLogin : handleSignup} className="payment-form">
            <div className="form-group">
              <label>사용자명</label>
              <input
                type="text"
                placeholder="username"
                value={authData.username}
                onChange={(e) => setAuthData({...authData, username: e.target.value})}
                required
              />
            </div>
            
            <div className="form-group">
              <label>비밀번호</label>
              <input
                type="password"
                placeholder="password"
                value={authData.password}
                onChange={(e) => setAuthData({...authData, password: e.target.value})}
                required
              />
            </div>

            {authMode === 'signup' && (
              <>
                <div className="form-group">
                  <label>이름</label>
                  <input
                    type="text"
                    placeholder="홍길동"
                    value={authData.name}
                    onChange={(e) => setAuthData({...authData, name: e.target.value})}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>이메일</label>
                  <input
                    type="email"
                    placeholder="user@example.com"
                    value={authData.email}
                    onChange={(e) => setAuthData({...authData, email: e.target.value})}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>전화번호</label>
                  <input
                    type="tel"
                    placeholder="010-1234-5678"
                    value={authData.phone}
                    onChange={(e) => setAuthData({...authData, phone: e.target.value})}
                    required
                  />
                </div>
              </>
            )}

            <div className="payment-actions">
              <button type="submit" className="pay-btn" disabled={loading}>
                {loading ? '처리 중...' : (authMode === 'login' ? '로그인' : '회원가입')}
              </button>
              <button 
                type="button" 
                className="cancel-btn" 
                onClick={() => {
                  setAuthMode(authMode === 'login' ? 'signup' : 'login');
                  setAuthData({ username: '', password: '', name: '', email: '', phone: '' });
                }}
              >
                {authMode === 'login' ? '회원가입' : '로그인'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'users':
        return (
          <>
            <section className="form-section">
              <h2>👤 새 사용자 추가</h2>
              <form onSubmit={handleUserSubmit} className="form">
                <div className="form-group">
                  <label htmlFor="name">이름:</label>
                  <input
                    type="text"
                    id="name"
                    value={newUser.name}
                    onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="email">이메일:</label>
                  <input
                    type="email"
                    id="email"
                    value={newUser.email}
                    onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="phone">전화번호:</label>
                  <input
                    type="tel"
                    id="phone"
                    value={newUser.phone}
                    onChange={(e) => setNewUser({...newUser, phone: e.target.value})}
                    placeholder="010-1234-5678"
                  />
                </div>
                <button type="submit" disabled={loading} className="submit-btn">
                  {loading ? '추가 중...' : '사용자 추가'}
                </button>
              </form>
            </section>

            <section className="list-section">
              <h2>📋 사용자 목록</h2>
              {loading ? <LoadingSkeleton count={4} /> : users.length === 0 ? (
                <div className="no-items">등록된 사용자가 없습니다.</div>
              ) : (
                <div className="grid">
                  {users.map(user => (
                    <div key={user.id} className="card">
                      <div className="card-info">
                        <h3>{user.name}</h3>
                        <p>📧 {user.email}</p>
                        <p>📱 {user.phone || 'N/A'}</p>
                        <small>ID: {user.id}</small>
                      </div>
                      <button 
                        onClick={() => handleUserDelete(user.id)}
                        className="delete-btn"
                        disabled={loading}
                      >
                        🗑️ 삭제
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        );

      case 'products':
        return (
          <>
            <section className="form-section">
              <h2>📦 새 상품 추가</h2>
              <form onSubmit={handleProductSubmit} className="form">
                <div className="form-group">
                  <label htmlFor="productName">상품명:</label>
                  <input
                    type="text"
                    id="productName"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="description">설명:</label>
                  <input
                    type="text"
                    id="description"
                    value={newProduct.description}
                    onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="price">가격:</label>
                  <input
                    type="number"
                    id="price"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                    required
                    min="0"
                    step="0.01"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="stock">재고:</label>
                  <input
                    type="number"
                    id="stock"
                    value={newProduct.stock}
                    onChange={(e) => setNewProduct({...newProduct, stock: e.target.value})}
                    required
                    min="0"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="category">카테고리:</label>
                  <input
                    type="text"
                    id="category"
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="image">상품 이미지:</label>
                  <div className="image-upload-container">
                    <input
                      type="file"
                      id="image"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="image-upload-input"
                    />
                    <label htmlFor="image" className="image-upload-label">
                      {newProduct.image ? '📷 이미지 변경' : '📷 이미지 선택'}
                    </label>
                    {newProduct.image && (
                      <div className="image-preview">
                        <img src={newProduct.image} alt="상품 미리보기" />
                      </div>
                    )}
                  </div>
                </div>
                <button type="submit" disabled={loading} className="submit-btn">
                  {loading ? '추가 중...' : '상품 추가'}
                </button>
              </form>
            </section>

            <section className="list-section">
              <h2>📦 상품 목록</h2>
              {loading ? <LoadingSkeleton count={6} /> : products.length === 0 ? (
                <div className="no-items">등록된 상품이 없습니다.</div>
              ) : (
                <div className="grid">
                  {products.map(product => (
                    <div key={product.id} className="card product-card">
                      {product.image && (
                        <div className="product-image">
                          <img src={product.image} alt={product.name} />
                        </div>
                      )}
                      <div className="card-info">
                        <h3>{product.name}</h3>
                        <p className="product-description">{product.description}</p>
                        <div className="price-badge">₩{product.price?.toLocaleString()}</div>
                        <div className="product-details">
                          <span className={`stock-badge ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}`}>
                            재고: {product.stock}개
                          </span>
                          <span className="category-tag">{product.category || 'N/A'}</span>
                        </div>
                        <small>상품코드: {product.id}</small>
                      </div>
                      <div className="card-actions">
                        <button 
                          onClick={() => addToCart(product)}
                          className="cart-btn"
                          disabled={loading || product.stock === 0}
                        >
                          🛒 장바구니
                        </button>
                        <button 
                          onClick={() => handleProductDelete(product.id)}
                          className="delete-btn"
                          disabled={loading}
                        >
                          🗑️ 삭제
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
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
                <div className="cart-header">
                  <button 
                    onClick={clearCart}
                    className="clear-cart-btn"
                    disabled={loading || cart.length === 0}
                  >
                    🗑️ 장바구니 비우기
                  </button>
                </div>
                
                <div className="cart-items">
                  {cart.map(item => (
                    <div key={item.id} className="cart-item">
                      <div className="cart-item-info">
                        <h4>{item.name}</h4>
                        <p>가격: ₩{item.price?.toLocaleString()}</p>
                        <div className="quantity-controls">
                          <button 
                            onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                            className="quantity-btn"
                            disabled={loading}
                          >
                            -
                          </button>
                          <span className="quantity">수량: {item.quantity}</span>
                          <button 
                            onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                            className="quantity-btn"
                            disabled={loading}
                          >
                            +
                          </button>
                        </div>
                        <p><strong>소계: ₩{(item.price * item.quantity)?.toLocaleString()}</strong></p>
                      </div>
                      <div className="cart-item-actions">
                        <button 
                          onClick={() => removeFromCart(item.id)}
                          className="remove-item-btn"
                          disabled={loading}
                        >
                          🗑️ 제거
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="cart-total">
                  <h3>총 금액: ₩{cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)?.toLocaleString()}</h3>
                  <div className="cart-actions">
                    <button 
                      onClick={createOrder}
                      className="order-btn"
                      disabled={loading || cart.length === 0}
                    >
                      {loading ? '주문 중...' : '주문하기'}
                    </button>
                  </div>
                </div>
              </>
            )}
          </section>
        );

      case 'orders':
        return (
          <section className="list-section">
            <h2>📋 주문 목록</h2>
            {loading && <div className="loading">로딩 중...</div>}
            {orders.length === 0 ? (
              <div className="no-items">주문이 없습니다.</div>
            ) : (
              <div className="grid">
                {orders.map(order => (
                  <div key={order.id} className="card">
                    <div className="card-info">
                      <h3>주문 #{order.id}</h3>
                      <p>사용자 ID: {order.userId}</p>
                      <p>주문일: {new Date(order.orderDate).toLocaleDateString()}</p>
                      <p>상태: {order.status}</p>
                      <p><strong>총 금액: ₩{order.totalAmount?.toLocaleString()}</strong></p>
                      {order.orderItems && (
                        <div className="order-items">
                          <h4>주문 항목:</h4>
                          {order.orderItems.map(item => (
                            <div key={item.id} className="order-item">
                              <small>{item.productName} x{item.quantity} (₩{item.price})</small>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <button className="theme-toggle" onClick={toggleDarkMode}>
          {isDarkMode ? '☀️ 라이트 모드' : '🌙 다크 모드'}
        </button>
        
        <h1>🏗️ MSA Demo Application</h1>
        <p>Spring Boot Microservices + React Frontend</p>
        
        {/* 인증 상태 표시 */}
        <div className="auth-info">
          {isAuthenticated ? (
            <div className="user-info">
              <span>🙋‍♂️ {currentUser?.name}님 환영합니다!</span>
              <button className="auth-btn logout-btn" onClick={handleLogout}>
                🚪 로그아웃
              </button>
            </div>
          ) : (
            <div className="auth-buttons">
              <button 
                className="auth-btn login-btn" 
                onClick={() => {
                  setAuthMode('login');
                  setShowAuthModal(true);
                }}
              >
                🔐 로그인
              </button>
              <button 
                className="auth-btn signup-btn" 
                onClick={() => {
                  setAuthMode('signup');
                  setShowAuthModal(true);
                }}
              >
                👤 회원가입
              </button>
            </div>
          )}
        </div>
        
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
      
      {/* 모달들 */}
      <PaymentModal />
      <AuthModal />
    </div>
  );
}

export default App;