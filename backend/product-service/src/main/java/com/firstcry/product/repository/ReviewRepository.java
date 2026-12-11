package com.firstcry.product.repository;

import com.firstcry.product.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByProductIdOrderByCreatedAtDesc(Long productId);
    List<Review> findTop6ByOrderByCreatedAtDesc();
    long countByProductId(Long productId);
}
