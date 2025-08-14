import { type Product, type InsertProduct, type Order, type InsertOrder } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Products
  getAllProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  
  // Orders
  getOrder(id: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  getAllOrders(): Promise<Order[]>;
}

export class MemStorage implements IStorage {
  private products: Map<string, Product>;
  private orders: Map<string, Order>;

  constructor() {
    this.products = new Map();
    this.orders = new Map();
    this.initializeProducts();
  }

  private initializeProducts() {
    const productData = [
      { name: "Baby Corn", price: 45, image: "https://images.unsplash.com/photo-1583258292688-d0213dc5a3a8?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" },
      { name: "Beans", price: 38, image: "https://images.unsplash.com/photo-1506976785307-8732e854ad03?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" },
      { name: "Beetroot", price: 42, image: "https://images.unsplash.com/photo-1594282486570-4b2e5e5b3ad8?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" },
      { name: "Bell Pepper", price: 65, image: "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" },
      { name: "Brinjal", price: 35, image: "https://images.unsplash.com/photo-1615485500704-8e990f9900f7?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" },
      { name: "Broccoli", price: 78, image: "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" },
      { name: "Cabbage", price: 28, image: "https://images.unsplash.com/photo-1594282486570-4b2e5e5b3ad8?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" },
      { name: "Capsicum", price: 52, image: "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" },
      { name: "Carrot", price: 48, image: "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" },
      { name: "Cauliflower", price: 32, image: "https://images.unsplash.com/photo-1568584711271-6162f2eb5267?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" },
      { name: "Chilli", price: 95, image: "https://images.unsplash.com/photo-1583258292688-d0213dc5a3a8?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" },
      { name: "Coriander", price: 25, image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" },
      { name: "Cucumber", price: 22, image: "https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" },
      { name: "Garlic", price: 85, image: "https://images.unsplash.com/photo-1553978297-833d09932d44?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" },
      { name: "Ginger", price: 72, image: "https://images.unsplash.com/photo-1553978297-833d09932d44?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" },
      { name: "Onion", price: 18, image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" },
      { name: "Potato", price: 24, image: "https://images.unsplash.com/photo-1582515073490-39981397c445?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" },
      { name: "Spinach", price: 35, image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" },
      { name: "Spring Onion", price: 15, image: "https://images.unsplash.com/photo-1613743983303-b3e89f8a2b80?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" },
      { name: "Tomato", price: 32, image: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300" },
    ];

    productData.forEach(product => {
      const id = randomUUID();
      this.products.set(id, {
        id,
        ...product,
        category: "vegetables",
        inStock: true,
      });
    });
  }

  async getAllProducts(): Promise<Product[]> {
    return Array.from(this.products.values());
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = { 
      ...insertProduct, 
      id,
      category: insertProduct.category || "vegetables",
      inStock: insertProduct.inStock ?? true
    };
    this.products.set(id, product);
    return product;
  }

  async getOrder(id: string): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const order: Order = {
      ...insertOrder,
      id,
      status: insertOrder.status || "pending",
      companyName: insertOrder.companyName || null,
      comments: insertOrder.comments || null,
      discount: insertOrder.discount || 0,
      createdAt: new Date(),
    };
    this.orders.set(id, order);
    return order;
  }

  async getAllOrders(): Promise<Order[]> {
    return Array.from(this.orders.values());
  }
}

export const storage = new MemStorage();
