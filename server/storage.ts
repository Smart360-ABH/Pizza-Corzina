import { type MenuItem, type InsertMenuItem, type CartItem, type InsertCartItem, type Order, type InsertOrder } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Menu Items
  getMenuItems(): Promise<MenuItem[]>;
  getMenuItemsByCategory(category: string): Promise<MenuItem[]>;
  getMenuItemById(id: string): Promise<MenuItem | undefined>;
  
  // Cart Items
  getCartItems(sessionId: string): Promise<(CartItem & { menuItem: MenuItem })[]>;
  addToCart(item: InsertCartItem): Promise<CartItem>;
  updateCartItemQuantity(id: string, quantity: number): Promise<CartItem | undefined>;
  removeFromCart(id: string): Promise<boolean>;
  clearCart(sessionId: string): Promise<boolean>;
  
  // Orders
  createOrder(order: InsertOrder): Promise<Order>;
  getOrder(id: string): Promise<Order | undefined>;
}

export class MemStorage implements IStorage {
  private menuItems: Map<string, MenuItem>;
  private cartItems: Map<string, CartItem>;
  private orders: Map<string, Order>;

  constructor() {
    this.menuItems = new Map();
    this.cartItems = new Map();
    this.orders = new Map();
    
    // Initialize with sample menu data
    this.initializeMenuItems();
  }

  private initializeMenuItems() {
    const items: MenuItem[] = [
      // Pizza
      {
        id: "pizza-1",
        name: "Маргарита",
        description: "Томатный соус, моцарелла, свежий базилик",
        price: "690.00",
        image: "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "pizza",
        isAvailable: "true"
      },
      {
        id: "pizza-2",
        name: "Пепперони",
        description: "Острая салями пепперони, моцарелла, томатный соус",
        price: "790.00",
        image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "pizza",
        isAvailable: "true"
      },
      {
        id: "pizza-3",
        name: "Четыре сыра",
        description: "Моцарелла, пармезан, дор-блю, гауда",
        price: "850.00",
        image: "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "pizza",
        isAvailable: "true"
      },
      {
        id: "pizza-4",
        name: "Гавайская",
        description: "Ветчина, ананасы, моцарелла, томатный соус",
        price: "760.00",
        image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "pizza",
        isAvailable: "true"
      },
      {
        id: "pizza-5",
        name: "Мясная",
        description: "Говядина, свинина, курица, моцарелла, томатный соус",
        price: "920.00",
        image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "pizza",
        isAvailable: "true"
      },
      {
        id: "pizza-6",
        name: "Овощная",
        description: "Помидоры, болгарский перец, лук, маслины, моцарелла",
        price: "680.00",
        image: "https://images.unsplash.com/photo-1565299507177-b0ac66763828?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "pizza",
        isAvailable: "true"
      },
      {
        id: "pizza-7",
        name: "Барбекю",
        description: "Курица, соус барбекю, лук, моцарелла",
        price: "820.00",
        image: "https://images.unsplash.com/photo-1534308983923-353928d96d9d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "pizza",
        isAvailable: "true"
      },
      {
        id: "pizza-8",
        name: "Морская",
        description: "Креветки, кальмары, моцарелла, соус песто",
        price: "980.00",
        image: "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "pizza",
        isAvailable: "true"
      },
      

      
      // Salads
      {
        id: "salad-1",
        name: "Цезарь с курицей",
        description: "Курица гриль, салат айсберг, пармезан, сухарики, соус цезарь",
        price: "380.00",
        image: "https://images.unsplash.com/photo-1546793665-c74683f339c1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "salads",
        isAvailable: "true"
      },
      {
        id: "salad-2",
        name: "Греческий",
        description: "Томаты, огурцы, сыр фета, маслины, лук, оливковое масло",
        price: "320.00",
        image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "salads",
        isAvailable: "true"
      },
      {
        id: "salad-3",
        name: "Морской коктейль",
        description: "Креветки, кальмары, мидии, микс салатов, лимонная заправка",
        price: "480.00",
        image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
        category: "salads",
        isAvailable: "true"
      },

    ];

    items.forEach(item => {
      this.menuItems.set(item.id, item);
    });
  }

  async getMenuItems(): Promise<MenuItem[]> {
    return Array.from(this.menuItems.values());
  }

  async getMenuItemsByCategory(category: string): Promise<MenuItem[]> {
    return Array.from(this.menuItems.values()).filter(item => item.category === category);
  }

  async getMenuItemById(id: string): Promise<MenuItem | undefined> {
    return this.menuItems.get(id);
  }

  async getCartItems(sessionId: string): Promise<(CartItem & { menuItem: MenuItem })[]> {
    const items = Array.from(this.cartItems.values())
      .filter(item => item.sessionId === sessionId);
    
    return items.map(item => {
      const menuItem = this.menuItems.get(item.menuItemId);
      if (!menuItem) throw new Error(`Menu item not found: ${item.menuItemId}`);
      return { ...item, menuItem };
    });
  }

  async addToCart(insertItem: InsertCartItem): Promise<CartItem> {
    // Check if item already exists in cart
    const existingItem = Array.from(this.cartItems.values())
      .find(item => item.sessionId === insertItem.sessionId && item.menuItemId === insertItem.menuItemId);
    
    if (existingItem) {
      // Update quantity
      const updatedItem = { ...existingItem, quantity: existingItem.quantity + insertItem.quantity };
      this.cartItems.set(existingItem.id, updatedItem);
      return updatedItem;
    } else {
      // Create new cart item
      const id = randomUUID();
      const cartItem: CartItem = { ...insertItem, id };
      this.cartItems.set(id, cartItem);
      return cartItem;
    }
  }

  async updateCartItemQuantity(id: string, quantity: number): Promise<CartItem | undefined> {
    const item = this.cartItems.get(id);
    if (!item) return undefined;
    
    if (quantity <= 0) {
      this.cartItems.delete(id);
      return undefined;
    }
    
    const updatedItem = { ...item, quantity };
    this.cartItems.set(id, updatedItem);
    return updatedItem;
  }

  async removeFromCart(id: string): Promise<boolean> {
    return this.cartItems.delete(id);
  }

  async clearCart(sessionId: string): Promise<boolean> {
    const itemsToRemove = Array.from(this.cartItems.values())
      .filter(item => item.sessionId === sessionId);
    
    itemsToRemove.forEach(item => {
      this.cartItems.delete(item.id);
    });
    
    return true;
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const order: Order = {
      ...insertOrder,
      id,
      createdAt: new Date().toISOString(),
    };
    this.orders.set(id, order);
    return order;
  }

  async getOrder(id: string): Promise<Order | undefined> {
    return this.orders.get(id);
  }
}

export const storage = new MemStorage();
