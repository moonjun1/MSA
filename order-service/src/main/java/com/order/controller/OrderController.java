package com.order.controller;

import com.order.dto.OrderRequest;
import com.order.model.Order;
import com.order.model.OrderStatus;
import com.order.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/orders")
@CrossOrigin(origins = "*")
public class OrderController {
    
    @Autowired
    private OrderService orderService;
    
    @GetMapping
    public List<Order> getAllOrders(@RequestHeader(value = "X-User-Id", required = false) String userIdHeader,
                                   @RequestHeader(value = "X-User-Role", required = false) String userRole) {
        // 관리자면 모든 주문, 일반 사용자면 자신의 주문만
        if ("ADMIN".equals(userRole)) {
            return orderService.getAllOrders();
        } else if (userIdHeader != null) {
            Long userId = Long.parseLong(userIdHeader);
            return orderService.getOrdersByUserId(userId);
        } else {
            return orderService.getAllOrders(); // 호환성을 위해 (인증 없는 경우)
        }
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Order> getOrderById(@PathVariable Long id,
                                            @RequestHeader(value = "X-User-Id", required = false) String userIdHeader,
                                            @RequestHeader(value = "X-User-Role", required = false) String userRole) {
        Optional<Order> order = orderService.getOrderById(id);
        
        if (order.isPresent()) {
            // 관리자가 아니고, 주문의 소유자가 아니면 접근 거부
            if (!"ADMIN".equals(userRole) && userIdHeader != null) {
                Long userId = Long.parseLong(userIdHeader);
                if (!order.get().getUserId().equals(userId)) {
                    return ResponseEntity.status(403).build(); // Forbidden
                }
            }
            return ResponseEntity.ok(order.get());
        }
        return ResponseEntity.notFound().build();
    }
    
    @GetMapping("/user/{userId}")
    public List<Order> getOrdersByUserId(@PathVariable Long userId,
                                       @RequestHeader(value = "X-User-Id", required = false) String userIdHeader,
                                       @RequestHeader(value = "X-User-Role", required = false) String userRole) {
        // 관리자가 아니고, 요청하는 userId가 본인이 아니면 접근 거부
        if (!"ADMIN".equals(userRole) && userIdHeader != null) {
            Long requestUserId = Long.parseLong(userIdHeader);
            if (!requestUserId.equals(userId)) {
                return List.of(); // 빈 리스트 반환
            }
        }
        return orderService.getOrdersByUserId(userId);
    }
    
    @PostMapping
    public ResponseEntity<Order> createOrder(@RequestBody OrderRequest orderRequest,
                                           @RequestHeader(value = "X-User-Id", required = false) String userIdHeader) {
        try {
            // 인증된 사용자가 있으면 해당 사용자로 주문 생성
            if (userIdHeader != null) {
                Long authenticatedUserId = Long.parseLong(userIdHeader);
                orderRequest.setUserId(authenticatedUserId);
            }
            
            Order order = orderService.createOrder(orderRequest);
            return ResponseEntity.ok(order);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PutMapping("/{id}/status")
    public ResponseEntity<Void> updateOrderStatus(@PathVariable Long id, @RequestBody OrderStatus status) {
        return orderService.updateOrderStatus(id, status) ? ResponseEntity.ok().build() : ResponseEntity.notFound().build();
    }
    
    @PutMapping("/{id}/cancel")
    public ResponseEntity<Void> cancelOrder(@PathVariable Long id) {
        return orderService.cancelOrder(id) ? ResponseEntity.ok().build() : ResponseEntity.badRequest().build();
    }
}