import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ShoppingCart, Leaf, Plus, Minus, Trash2, X, Check, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { apiRequest } from "@/lib/queryClient";
import type { Product, Order } from "@shared/schema";
import emailjs from "@emailjs/browser";

// EmailJS Configuration
// To enable email functionality, you need to:
// 1. Sign up at https://www.emailjs.com/
// 2. Create a service (Gmail, Outlook, etc.)
// 3. Create an email template
// 4. Get your service ID, template ID, and public key
// 5. Replace the values below or set them as environment variables

const EMAILJS_CONFIG = {
  SERVICE_ID: import.meta.env.VITE_EMAILJS_SERVICE_ID || "service_placeholder",
  TEMPLATE_ID_CUSTOMER: import.meta.env.VITE_EMAILJS_TEMPLATE_ID_CUSTOMER || "template_customer",
  TEMPLATE_ID_SELLER: import.meta.env.VITE_EMAILJS_TEMPLATE_ID_SELLER || "template_seller", 
  PUBLIC_KEY: import.meta.env.VITE_EMAILJS_PUBLIC_KEY || "public_key_placeholder",
};

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

const orderFormSchema = z.object({
  customerName: z.string().min(1, "Full name is required"),
  companyName: z.string().optional(),
  email: z.string().email("Please enter a valid email address"),
  phoneNumber: z.string().min(1, "Phone number is required"),
  address: z.string().min(1, "Address is required"),
  deliveryDate: z.string().min(1, "Delivery date is required"),
  comments: z.string().optional(),
});

type OrderFormData = z.infer<typeof orderFormSchema>;

export default function Home() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [voucherCode, setVoucherCode] = useState("");
  const [voucherApplied, setVoucherApplied] = useState(false);
  const [discountPercent, setDiscountPercent] = useState(0);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch products
  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const orderForm = useForm<OrderFormData>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: {
      customerName: "",
      companyName: "",
      email: "",
      phoneNumber: "",
      address: "",
      deliveryDate: "",
      comments: "",
    },
  });

  // Set minimum delivery date to tomorrow
  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateString = tomorrow.toISOString().split('T')[0];
    orderForm.setValue("deliveryDate", dateString);
  }, [orderForm]);

  // Create order mutation
  const createOrderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      const response = await apiRequest("POST", "/api/orders", orderData);
      return response.json();
    },
    onSuccess: (order: Order) => {
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      
      // Send emails using EmailJS
      sendOrderEmails(order);
      
      toast({
        title: "Order placed successfully!",
        description: "You will receive a confirmation email shortly.",
      });
      
      // Clear cart and close modals
      setCart([]);
      setVoucherApplied(false);
      setDiscountPercent(0);
      setVoucherCode("");
      setIsOrderModalOpen(false);
      setIsCartOpen(false);
      orderForm.reset();
    },
    onError: (error) => {
      toast({
        title: "Order failed",
        description: "Please try again later.",
        variant: "destructive",
      });
    },
  });

  const sendOrderEmails = async (order: Order) => {
    try {
      console.log("Starting email send process...");
      console.log("EmailJS Config:", {
        serviceId: EMAILJS_CONFIG.SERVICE_ID,
        customerTemplateId: EMAILJS_CONFIG.TEMPLATE_ID_CUSTOMER,
        sellerTemplateId: EMAILJS_CONFIG.TEMPLATE_ID_SELLER,
        publicKey: EMAILJS_CONFIG.PUBLIC_KEY ? "***configured***" : "missing"
      });

      // Check if credentials are properly configured
      if (
        EMAILJS_CONFIG.SERVICE_ID === "service_placeholder" ||
        EMAILJS_CONFIG.TEMPLATE_ID_CUSTOMER === "template_customer" ||
        EMAILJS_CONFIG.TEMPLATE_ID_SELLER === "template_seller" ||
        EMAILJS_CONFIG.PUBLIC_KEY === "public_key_placeholder"
      ) {
        throw new Error("EmailJS credentials are not properly configured. Please update your environment variables.");
      }

      // Initialize EmailJS
      emailjs.init(EMAILJS_CONFIG.PUBLIC_KEY);

      // Format order items for email
      const formatOrderItems = (items: CartItem[]) => {
        return items.map(item => 
          `• ${item.name} - Qty: ${item.quantity} - ₹${item.price} each`
        ).join('\n');
      };

      const customerEmailParams = {
        to_name: order.customerName,
        to_email: order.email,
        from_name: "xyzOrganics",
        reply_to: order.email,
        customer_name: order.customerName,
        order_id: order.id,
        order_total: `₹${order.total}`,
        delivery_date: order.deliveryDate,
        order_items: formatOrderItems(order.items as CartItem[]),
        customer_address: order.address,
        customer_phone: order.phoneNumber,
        message: `Thank you for your order! We'll deliver your fresh organic vegetables on ${order.deliveryDate}.`,
      };

      console.log("Sending customer email...", customerEmailParams);

      // Send confirmation email to customer
      const customerResult = await emailjs.send(
        EMAILJS_CONFIG.SERVICE_ID,
        EMAILJS_CONFIG.TEMPLATE_ID_CUSTOMER,
        customerEmailParams
      );

      console.log("Customer email sent successfully:", customerResult);

      const sellerEmailParams = {
        to_name: "xyzOrganics Team",
        to_email: import.meta.env.VITE_SELLER_EMAIL_ADDRESS || "hello@xyzorganics.com",
        from_name: "Order System",
        reply_to: order.email,
        customer_name: order.customerName,
        customer_email: order.email,
        customer_phone: order.phoneNumber,
        customer_address: order.address,
        company_name: order.companyName || "Not provided",
        order_id: order.id,
        order_total: `₹${order.total}`,
        delivery_date: order.deliveryDate,
        order_items: formatOrderItems(order.items as CartItem[]),
        comments: order.comments || "No additional comments",
        message: `New order received from ${order.customerName}. Please prepare for delivery on ${order.deliveryDate}.`,
      };

      console.log("Sending seller email...", sellerEmailParams);

      // Send order notification to seller
      const sellerResult = await emailjs.send(
        EMAILJS_CONFIG.SERVICE_ID,
        EMAILJS_CONFIG.TEMPLATE_ID_SELLER,
        sellerEmailParams
      );

      console.log("Seller email sent successfully:", sellerResult);
      console.log("All emails sent successfully!");
      
    } catch (error) {
      console.error("Failed to send emails:", error);
      
      // Show different messages based on error type
      let errorMessage = "Email notifications are not configured yet. Order was saved successfully.";
      
      if (error instanceof Error) {
        if (error.message.includes("credentials are not properly configured")) {
          errorMessage = "Email setup incomplete. Please configure your EmailJS credentials in the Secrets tab.";
        } else if (error.message.includes("Invalid template ID") || error.message.includes("template not found")) {
          errorMessage = "Email templates not found. Please create email templates in your EmailJS dashboard.";
        } else if (error.message.includes("Invalid service ID") || error.message.includes("service not found")) {
          errorMessage = "Email service not found. Please check your EmailJS service configuration.";
        } else {
          errorMessage = `Email error: ${error.message}`;
        }
      }
      
      toast({
        title: "Order placed successfully",
        description: errorMessage,
        variant: "default",
      });
    }
  };

  const addToCart = (product: Product) => {
    setCart(currentCart => {
      const existingItem = currentCart.find(item => item.id === product.id);
      if (existingItem) {
        return currentCart.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...currentCart, {
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: 1,
        image: product.image,
      }];
    });

    toast({
      title: `${product.name} added to cart!`,
      description: "Item has been added to your shopping cart.",
    });
  };

  const getProductQuantityInCart = (productId: string): number => {
    const item = cart.find(item => item.id === productId);
    return item ? item.quantity : 0;
  };

  const addProductToCart = (product: Product) => {
    addToCart(product);
  };

  const removeProductFromCart = (productId: string, quantity: number) => {
    if (quantity <= 1) {
      removeFromCart(productId);
    } else {
      updateQuantity(productId, quantity - 1);
    }
  };

  const removeFromCart = (productId: string) => {
    setCart(currentCart => currentCart.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(currentCart =>
      currentCart.map(item =>
        item.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const applyVoucher = () => {
    if (voucherCode.toUpperCase() === "SAVE10") {
      if (!voucherApplied) {
        setVoucherApplied(true);
        setDiscountPercent(10);
        toast({
          title: "Voucher applied!",
          description: "10% discount has been applied to your order.",
        });
      } else {
        toast({
          title: "Voucher already applied",
          description: "This voucher is already active on your order.",
        });
      }
    } else if (voucherCode.trim() === "") {
      toast({
        title: "Please enter a voucher code",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Invalid voucher code",
        variant: "destructive",
      });
    }
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discountAmount = voucherApplied ? Math.round(subtotal * discountPercent / 100) : 0;
  const total = subtotal - discountAmount;
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const onSubmitOrder = (data: OrderFormData) => {
    const orderData = {
      ...data,
      items: cart,
      subtotal,
      discount: discountAmount,
      total,
      status: "pending",
    };

    createOrderMutation.mutate(orderData);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-slate-600">Loading fresh vegetables...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-emerald-600 rounded-full flex items-center justify-center">
                <Leaf className="text-white" size={20} />
              </div>
              <h1 className="text-2xl font-bold text-emerald-800">xyzOrganics</h1>
            </div>

            <nav className="hidden md:flex space-x-8">
              <a href="#products" className="text-slate-600 hover:text-emerald-600 font-medium transition-colors">Products</a>
              <a href="#about" className="text-slate-600 hover:text-emerald-600 font-medium transition-colors">About</a>
              <a href="#contact" className="text-slate-600 hover:text-emerald-600 font-medium transition-colors">Contact</a>
            </nav>

            <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="relative">
                  <ShoppingCart size={20} />
                  {totalItems > 0 && (
                    <Badge className="absolute -top-2 -right-2 bg-emerald-600 text-white min-w-[20px] h-5 flex items-center justify-center text-xs">
                      {totalItems}
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent className="w-96 sm:max-w-md">
                <SheetHeader>
                  <SheetTitle>Shopping Cart</SheetTitle>
                </SheetHeader>

                <div className="flex flex-col h-full">
                  {/* Cart Items */}
                  <div className="flex-1 overflow-y-auto py-6">
                    {cart.length === 0 ? (
                      <div className="text-center py-12">
                        <ShoppingCart className="mx-auto h-12 w-12 text-slate-300 mb-4" />
                        <p className="text-slate-500">Your cart is empty</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {cart.map((item) => (
                          <div key={item.id} className="flex items-center space-x-4 p-4 border border-slate-200 rounded-lg">
                            <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-md" />
                            <div className="flex-1">
                              <h4 className="font-medium text-slate-900">{item.name}</h4>
                              <p className="text-emerald-600 font-semibold">₹{item.price}</p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                className="w-8 h-8 p-0"
                              >
                                <Minus size={14} />
                              </Button>
                              <span className="w-8 text-center font-medium">{item.quantity}</span>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                className="w-8 h-8 p-0"
                              >
                                <Plus size={14} />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => removeFromCart(item.id)}
                                className="w-8 h-8 p-0 text-red-500 hover:text-red-700"
                              >
                                <Trash2 size={14} />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Voucher Section */}
                  {cart.length > 0 && (
                    <div className="border-t pt-6 space-y-4">
                      <div>
                        <Label htmlFor="voucher">Voucher Code</Label>
                        <div className="flex space-x-2">
                          <Input
                            id="voucher"
                            value={voucherCode}
                            onChange={(e) => setVoucherCode(e.target.value)}
                            placeholder="Enter code"
                            className="flex-1"
                          />
                          <Button onClick={applyVoucher} size="sm">Apply</Button>
                        </div>
                      </div>

                      {/* Cart Total */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Subtotal:</span>
                          <span>₹{subtotal}</span>
                        </div>
                        {voucherApplied && (
                          <div className="flex justify-between text-sm text-emerald-600">
                            <span>Discount (10%):</span>
                            <span>-₹{discountAmount}</span>
                          </div>
                        )}
                        <Separator />
                        <div className="flex justify-between font-bold text-lg">
                          <span>Total:</span>
                          <span>₹{total}</span>
                        </div>
                      </div>

                      <Button
                        onClick={() => setIsOrderModalOpen(true)}
                        className="w-full bg-emerald-600 hover:bg-emerald-700"
                        disabled={cart.length === 0}
                      >
                        Buy Now
                      </Button>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-emerald-50 to-emerald-100 py-20">
        <div className="absolute inset-0 opacity-10">
          <img 
            src="https://images.unsplash.com/photo-1416879595882-3373a0480b5b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=800" 
            alt="Organic vegetable garden" 
            className="w-full h-full object-cover" 
          />
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-5xl md:text-6xl font-bold text-emerald-900 mb-6">
            Fresh & Organic
            <span className="block text-emerald-600">Vegetables</span>
          </h2>
          <p className="text-xl text-emerald-700 mb-8 max-w-2xl mx-auto">
            Farm-fresh, pesticide-free vegetables delivered straight to your door. 
            Experience the pure taste of nature with xyzOrganics.
          </p>
          <Button
            onClick={() => document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 text-lg"
          >
            <ShoppingCart className="mr-2" size={20} />
            Shop Now
          </Button>
        </div>
      </section>

      {/* Products Section */}
      <section id="products" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="text-4xl font-bold text-slate-900 mb-4">Our Fresh Produce</h3>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Handpicked organic vegetables grown with love and care for your healthy lifestyle.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {products.map((product) => {
              const quantityInCart = getProductQuantityInCart(product.id);
              
              return (
                <Card key={product.id} className="group hover:shadow-xl transition-shadow border border-slate-200 overflow-hidden">
                  <div className="aspect-[4/3] overflow-hidden relative">
                    <img 
                      src={product.image} 
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {quantityInCart > 0 && (
                      <div className="absolute top-2 right-2 bg-emerald-600 text-white text-sm font-semibold px-2 py-1 rounded-full">
                        {quantityInCart}
                      </div>
                    )}
                  </div>
                  <CardContent className="p-6">
                    <h4 className="text-lg font-semibold text-slate-900 mb-2">{product.name}</h4>
                    <p className="text-2xl font-bold text-emerald-600 mb-4">₹{product.price}/kg</p>
                    
                    {quantityInCart === 0 ? (
                      <Button
                        onClick={() => addProductToCart(product)}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        <Plus className="mr-2" size={16} />
                        Add to Cart
                      </Button>
                    ) : (
                      <div className="flex items-center justify-between gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removeProductFromCart(product.id, quantityInCart)}
                          className="flex-1 border-emerald-600 text-emerald-600 hover:bg-emerald-50"
                        >
                          <Minus size={16} />
                        </Button>
                        <span className="text-lg font-semibold text-slate-900 min-w-[2rem] text-center">
                          {quantityInCart}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => addProductToCart(product)}
                          className="flex-1 border-emerald-600 text-emerald-600 hover:bg-emerald-50"
                        >
                          <Plus size={16} />
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="lg:order-first">
              <img 
                src="https://images.unsplash.com/photo-1500595046743-cd271d694d30?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600" 
                alt="Organic farming" 
                className="rounded-2xl shadow-xl w-full" 
              />
            </div>
            <div>
              <h3 className="text-4xl font-bold text-slate-900 mb-6">Why Choose xyzOrganics?</h3>
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-emerald-600 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <Leaf className="text-white" size={16} />
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-slate-900 mb-2">100% Organic</h4>
                    <p className="text-slate-600">No pesticides, chemicals, or artificial additives. Pure, natural vegetables grown the traditional way.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-emerald-600 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <ShoppingCart className="text-white" size={16} />
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-slate-900 mb-2">Farm Fresh Delivery</h4>
                    <p className="text-slate-600">Harvested to order and delivered within 24 hours to ensure maximum freshness and nutrition.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-emerald-600 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <Check className="text-white" size={16} />
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-slate-900 mb-2">Supporting Local Farmers</h4>
                    <p className="text-slate-600">We work directly with local organic farmers to ensure fair prices and sustainable practices.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-emerald-800 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-emerald-600 rounded-full flex items-center justify-center">
                  <Leaf className="text-white" size={20} />
                </div>
                <h3 className="text-xl font-bold">xyzOrganics</h3>
              </div>
              <p className="text-emerald-100 mb-4">
                Fresh, organic vegetables delivered from farm to your table. Supporting sustainable agriculture and healthy living.
              </p>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-emerald-100">
                <li><a href="#products" className="hover:text-white transition-colors">Products</a></li>
                <li><a href="#about" className="hover:text-white transition-colors">About Us</a></li>
                <li><a href="#contact" className="hover:text-white transition-colors">Contact</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Contact Info</h4>
              <div className="space-y-2 text-emerald-100">
                <p>📞 +91 98765 43210</p>
                <p>✉️ hello@xyzorganics.com</p>
                <p>📍 123 Farm Road, Green Valley</p>
              </div>
            </div>
          </div>
          
          <div className="border-t border-emerald-700 mt-8 pt-8 text-center text-emerald-200">
            <p>&copy; 2024 xyzOrganics. All rights reserved. | Made with 💚 for healthy living</p>
          </div>
        </div>
      </footer>

      {/* Order Form Modal */}
      <Dialog open={isOrderModalOpen} onOpenChange={setIsOrderModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Complete Your Order</DialogTitle>
          </DialogHeader>

          <Form {...orderForm}>
            <form onSubmit={orderForm.handleSubmit(onSubmitOrder)} className="space-y-6">
              {/* Order Summary */}
              <div className="bg-emerald-50 p-4 rounded-lg">
                <h4 className="font-semibold text-emerald-800 mb-2">Order Summary</h4>
                <div className="text-sm text-emerald-700 space-y-1">
                  {cart.map((item) => (
                    <div key={item.id} className="flex justify-between">
                      <span>{item.name} × {item.quantity}</span>
                      <span>₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                  {voucherApplied && (
                    <div className="flex justify-between text-emerald-600">
                      <span>Discount (10%)</span>
                      <span>-₹{discountAmount}</span>
                    </div>
                  )}
                </div>
                <div className="border-t border-emerald-200 mt-3 pt-3">
                  <div className="flex justify-between font-bold text-emerald-800">
                    <span>Total:</span>
                    <span>₹{total}</span>
                  </div>
                </div>
              </div>

              {/* Customer Information */}
              <div className="grid md:grid-cols-2 gap-6">
                <FormField
                  control={orderForm.control}
                  name="customerName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name *</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={orderForm.control}
                  name="companyName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Business/Company Name</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={orderForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email *</FormLabel>
                      <FormControl>
                        <Input type="email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={orderForm.control}
                  name="phoneNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number *</FormLabel>
                      <FormControl>
                        <Input type="tel" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={orderForm.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address *</FormLabel>
                    <FormControl>
                      <Textarea {...field} rows={3} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={orderForm.control}
                name="deliveryDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Expected Delivery Date *</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        {...field}
                        min={new Date(Date.now() + 86400000).toISOString().split('T')[0]}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={orderForm.control}
                name="comments"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Additional Comments</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        rows={3}
                        placeholder="Any special instructions or requirements..."
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex space-x-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsOrderModalOpen(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                  disabled={createOrderMutation.isPending}
                >
                  {createOrderMutation.isPending ? "Processing..." : "Place Order"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
