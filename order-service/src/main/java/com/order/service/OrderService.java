package com.order.service;

import com.order.client.ProductClient;
import com.order.dto.OrderRequest;
import com.order.model.Order;
import com.order.model.OrderItem;
import com.order.model.OrderStatus;
import com.order.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class OrderService {
    
    @Autowired
    private OrderRepository orderRepository;
    
    @Autowired
    private ProductClient productClient;
    
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }
    
    public Optional<Order> getOrderById(Long id) {
        return orderRepository.findById(id);
    }
    
    public List<Order> getOrdersByUserId(Long userId) {
        return orderRepository.findByUserId(userId);
    }
    
    @Transactional
    public Order createOrder(OrderRequest orderRequest) {
        double totalAmount = 0;
        List<OrderItem> orderItems = new ArrayList<>();
        
        for (OrderRequest.OrderItemRequest itemRequest : orderRequest.getItems()) {
            ProductClient.ProductResponse product = productClient.getProduct(itemRequest.getProductId());
            
            if (product.getStock() < itemRequest.getQuantity()) {
                throw new RuntimeException("재고가 부족합니다: " + product.getName());
            }
            
            double itemTotal = product.getPrice() * itemRequest.getQuantity();
            totalAmount += itemTotal;
            
            OrderItem orderItem = new OrderItem(
                product.getId(),
                product.getName(),
                product.getPrice(),
                itemRequest.getQuantity()
            );
            orderItems.add(orderItem);
            
            productClient.updateStock(product.getId(), product.getStock() - itemRequest.getQuantity());
        }
        
        Order order = new Order(orderRequest.getUserId(), totalAmount);
        order = orderRepository.save(order);
        
        for (OrderItem item : orderItems) {
            item.setOrder(order);
        }
        order.setOrderItems(orderItems);
        
        return orderRepository.save(order);
    }
    
    public boolean updateOrderStatus(Long id, OrderStatus status) {
        Optional<Order> order = orderRepository.findById(id);
        if (order.isPresent()) {
            Order o = order.get();
            o.setStatus(status);
            orderRepository.save(o);
            return true;
        }
        return false;
    }
    
    public boolean cancelOrder(Long id) {
        Optional<Order> order = orderRepository.findById(id);
        if (order.isPresent() && order.get().getStatus() == OrderStatus.PENDING) {
            Order o = order.get();
            o.setStatus(OrderStatus.CANCELLED);
            
            for (OrderItem item : o.getOrderItems()) {
                ProductClient.ProductResponse product = productClient.getProduct(item.getProductId());
                productClient.updateStock(product.getId(), product.getStock() + item.getQuantity());
            }
            
            orderRepository.save(o);
            return true;
        }
        return false;
    }
}