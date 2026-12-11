package com.firstcry.product.repository;

import com.firstcry.product.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByCategoryIgnoreCase(String category);

    List<Product> findByIsFeaturedTrue();

    List<Product> findByIsTrendingTrue();

    List<Product> findByIsBestSellerTrue();

    List<Product> findByIsNewArrivalTrue();

    List<Product> findTop6ByCategoryIgnoreCaseAndIdNot(String category, Long id);

    @Query("SELECT p FROM Product p WHERE " +
           "(:query IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "  OR LOWER(p.description) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "  OR LOWER(p.brand) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "  OR LOWER(p.category) LIKE LOWER(CONCAT('%', :query, '%'))) AND " +
           "(:category IS NULL OR " +
           "  (LOWER(:category) = 'new arrivals' AND (p.isNewArrival = true OR LOWER(p.category) = 'new arrivals')) OR " +
           "  (LOWER(:category) = 'best sellers' AND (p.isBestSeller = true OR LOWER(p.category) = 'best sellers')) OR " +
           "  LOWER(p.category) = LOWER(:category)) AND " +
           "(:ageGroup IS NULL OR LOWER(p.ageGroup) = LOWER(:ageGroup)) AND " +
           "(:minPrice IS NULL OR p.price >= :minPrice) AND " +
           "(:maxPrice IS NULL OR p.price <= :maxPrice)")
    List<Product> searchAndFilter(
            @Param("query") String query,
            @Param("category") String category,
            @Param("ageGroup") String ageGroup,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice
    );
}
