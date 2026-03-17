package com.inventory.backend.service;

import com.inventory.backend.entity.Product;
import com.inventory.backend.repository.ProductRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProductService {

    @Autowired
    private ProductRepository repo;

    public Product add(Product p) {
        return repo.save(p);
    }

    public List<Product> getAll() {
        return repo.findAll();
    }

    public Product getById(Long id) {
        return repo.findById(id).orElse(null);
    }

    public Product update(Long id, Product newProduct) {
        Product p = repo.findById(id).orElse(null);
        if (p != null) {
            p.setName(newProduct.getName());
            p.setCategory(newProduct.getCategory());
            p.setQuantity(newProduct.getQuantity());
            p.setPrice(newProduct.getPrice());
            p.setDescription(newProduct.getDescription());
            return repo.save(p);
        }
        return null;
    }

    public void delete(Long id) {
        repo.deleteById(id);
    }
}