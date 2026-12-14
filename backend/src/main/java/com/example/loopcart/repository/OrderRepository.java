package com.example.loopcart.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.loopcart.model.Order;
import com.example.loopcart.model.OrderStatus;
import com.example.loopcart.model.User;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByUser(User user);
    List<Order> findByStatus(OrderStatus status);
    List<Order> findByUserUserId(Long userId);
    List<Order> findByStatusAndUserUserId(OrderStatus status, Long userId);

    @Query("SELECT o FROM Order o LEFT JOIN FETCH o.orderItems WHERE o.orderId = :orderId")
    Optional<Order> findByIdWithItems(@Param("orderId") Long orderId);

    @Query("SELECT COUNT(o) > 0 FROM Order o WHERE o.user.userId = :userId AND o.status IN :statuses")
    boolean existsByUserUserIdAndStatusIn(@Param("userId") Long userId, @Param("statuses") List<OrderStatus> statuses);

    @Query("SELECT COUNT(oi) > 0 FROM OrderItem oi JOIN oi.order o WHERE oi.product.productId = :productId AND o.status IN :statuses")
    boolean existsByProductIdAndStatusIn(@Param("productId") Long productId, @Param("statuses") List<OrderStatus> statuses);
}