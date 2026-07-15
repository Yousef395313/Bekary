import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCart } from "@/context/cart-context";
import { useCreateOrder } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";
import { ArrowLeft, CalendarIcon, Loader2, Info } from "lucide-react";
import { format } from "date-fns";

const orderSchema = z.object({
  type: z.enum(["bulk", "catering"]),
  customerName: z.string().min(2, "Name is required"),
  customerEmail: z.string().email("Valid email is required"),
  customerPhone: z.string().min(10, "Valid phone number is required"),
  eventDate: z.string().min(1, "Date is required"),
  eventAddress: z.string().optional(),
  guestCount: z.coerce.number().optional().nullable(),
  specialRequests: z.string().optional(),
});

type OrderFormValues = z.infer<typeof orderSchema>;

export default function Order() {
  const [, setLocation] = useLocation();
  const { items, subtotal, clearCart } = useCart();
  const createOrder = useCreateOrder();
  
  // Set tomorrow as default minimum date
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDateStr = tomorrow.toISOString().split("T")[0];

  const form = useForm<OrderFormValues>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      type: "bulk",
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      eventDate: minDateStr,
      eventAddress: "",
      guestCount: null,
      specialRequests: "",
    },
  });

  const orderType = form.watch("type");

  // Redirect if cart is empty
  useEffect(() => {
    if (items.length === 0) {
      toast.info("Please add items to your cart first");
      setLocation("/menu");
    }
  }, [items.length, setLocation]);

  const onSubmit = (data: OrderFormValues) => {
    if (items.length === 0) return;

    createOrder.mutate({
      data: {
        ...data,
        // The API schema types: OrderInputType
        type: data.type as 'bulk' | 'catering',
        items: items.map(item => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          notes: "", // Could add item-level notes to cart later
        }))
      }
    }, {
      onSuccess: (order) => {
        clearCart();
        toast.success("Order placed successfully!");
        setLocation(`/order/confirmation?id=${order.id}`);
      },
      onError: () => {
        toast.error("Failed to place order. Please try again.");
      }
    });
  };

  if (items.length === 0) return null; // Prevent flash before redirect

  return (
    <div className="min-h-screen bg-background py-16">
      <div className="container mx-auto px-4 md:px-6 max-w-6xl">
        <button 
          onClick={() => setLocation("/cart")}
          className="inline-flex items-center text-muted-foreground hover:text-primary transition-colors text-sm font-medium mb-8"
        >
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Cart
        </button>

        <h1 className="font-serif text-4xl font-bold mb-10 text-foreground">Checkout</h1>

        <div className="grid lg:grid-cols-3 gap-12">
          {/* Form */}
          <div className="lg:col-span-2">
            <Card className="bg-card border-border shadow-sm">
              <CardContent className="p-8">
                <form id="order-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                  
                  {/* Order Type */}
                  <div className="space-y-4">
                    <h3 className="font-serif text-2xl font-bold border-b border-border pb-2">Order Type</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div 
                        className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${orderType === 'bulk' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}
                        onClick={() => form.setValue("type", "bulk")}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-bold text-foreground">Pickup / Bulk</h4>
                          <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${orderType === 'bulk' ? 'border-primary' : 'border-muted-foreground'}`}>
                            {orderType === 'bulk' && <div className="w-3 h-3 rounded-full bg-primary" />}
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground">Pick up large orders from our bakery.</p>
                      </div>
                      
                      <div 
                        className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${orderType === 'catering' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'}`}
                        onClick={() => form.setValue("type", "catering")}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-bold text-foreground">Catering</h4>
                          <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${orderType === 'catering' ? 'border-primary' : 'border-muted-foreground'}`}>
                            {orderType === 'catering' && <div className="w-3 h-3 rounded-full bg-primary" />}
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground">Delivery and setup for events.</p>
                      </div>
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="space-y-4">
                    <h3 className="font-serif text-2xl font-bold border-b border-border pb-2">Contact Details</h3>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground">Full Name *</label>
                        <input 
                          {...form.register("customerName")}
                          className="w-full bg-background border border-input rounded-md h-12 px-4 focus:outline-none focus:ring-2 focus:ring-primary"
                          placeholder="Jane Doe"
                        />
                        {form.formState.errors.customerName && (
                          <p className="text-sm text-destructive">{form.formState.errors.customerName.message}</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground">Phone Number *</label>
                        <input 
                          {...form.register("customerPhone")}
                          className="w-full bg-background border border-input rounded-md h-12 px-4 focus:outline-none focus:ring-2 focus:ring-primary"
                          placeholder="(555) 123-4567"
                        />
                        {form.formState.errors.customerPhone && (
                          <p className="text-sm text-destructive">{form.formState.errors.customerPhone.message}</p>
                        )}
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <label className="text-sm font-medium text-foreground">Email Address *</label>
                        <input 
                          {...form.register("customerEmail")}
                          type="email"
                          className="w-full bg-background border border-input rounded-md h-12 px-4 focus:outline-none focus:ring-2 focus:ring-primary"
                          placeholder="jane@example.com"
                        />
                        {form.formState.errors.customerEmail && (
                          <p className="text-sm text-destructive">{form.formState.errors.customerEmail.message}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Event Details */}
                  <div className="space-y-4">
                    <h3 className="font-serif text-2xl font-bold border-b border-border pb-2">Event Details</h3>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground">Date *</label>
                        <div className="relative">
                          <input 
                            {...form.register("eventDate")}
                            type="date"
                            min={minDateStr}
                            className="w-full bg-background border border-input rounded-md h-12 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary"
                          />
                          <CalendarIcon className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                        </div>
                        {form.formState.errors.eventDate && (
                          <p className="text-sm text-destructive">{form.formState.errors.eventDate.message}</p>
                        )}
                      </div>
                      
                      {orderType === 'catering' && (
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-foreground">Estimated Guest Count</label>
                          <input 
                            {...form.register("guestCount")}
                            type="number"
                            min="1"
                            className="w-full bg-background border border-input rounded-md h-12 px-4 focus:outline-none focus:ring-2 focus:ring-primary"
                            placeholder="e.g. 50"
                          />
                        </div>
                      )}
                      
                      {orderType === 'catering' && (
                        <div className="space-y-2 md:col-span-2">
                          <label className="text-sm font-medium text-foreground">Delivery Address</label>
                          <input 
                            {...form.register("eventAddress")}
                            className="w-full bg-background border border-input rounded-md h-12 px-4 focus:outline-none focus:ring-2 focus:ring-primary"
                            placeholder="123 Main St, City, State"
                          />
                        </div>
                      )}
                      
                      <div className="space-y-2 md:col-span-2">
                        <label className="text-sm font-medium text-foreground">Special Requests / Notes</label>
                        <textarea 
                          {...form.register("specialRequests")}
                          className="w-full bg-background border border-input rounded-md p-4 min-h-[120px] focus:outline-none focus:ring-2 focus:ring-primary resize-y"
                          placeholder="Allergies, delivery instructions, or specific packaging requests..."
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-secondary/10 p-4 rounded-xl flex gap-3 text-sm text-secondary-foreground">
                    <Info className="h-5 w-5 shrink-0 text-secondary" />
                    <p>We require at least 24 hours notice for all orders. A member of our team will call you to confirm details and arrange payment after submission.</p>
                  </div>

                </form>
              </CardContent>
            </Card>
          </div>

          {/* Summary Sidebar */}
          <div>
            <Card className="sticky top-24 bg-primary text-primary-foreground border-none shadow-xl overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-bl-full pointer-events-none" />
              <CardContent className="p-6 relative z-10">
                <h3 className="font-serif text-2xl font-bold mb-6 pb-4 border-b border-white/20">Your Order</h3>
                
                <ul className="space-y-4 mb-6">
                  {items.map(item => (
                    <li key={item.menuItemId} className="flex justify-between text-sm">
                      <span className="flex-1 opacity-90">{item.quantity}x {item.name}</span>
                      <span className="font-medium whitespace-nowrap ml-4">{formatCurrency(item.price * item.quantity)}</span>
                    </li>
                  ))}
                </ul>
                
                <div className="space-y-2 mb-6 pt-4 border-t border-white/20 text-sm opacity-90">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Estimated Tax</span>
                    <span>{formatCurrency(subtotal * 0.08)}</span>
                  </div>
                  {orderType === 'catering' && (
                    <div className="flex justify-between italic">
                      <span>Delivery Fee</span>
                      <span>TBD</span>
                    </div>
                  )}
                </div>
                
                <div className="flex justify-between items-end mb-8 pt-4 border-t border-white/20">
                  <span className="font-bold">Total Estimate</span>
                  <span className="font-serif text-3xl font-bold">
                    {formatCurrency(subtotal * 1.08)}
                  </span>
                </div>
                
                <Button 
                  type="submit" 
                  form="order-form"
                  size="lg" 
                  className="w-full h-14 text-lg rounded-xl bg-white text-primary hover:bg-white/90 shadow-md font-bold"
                  disabled={createOrder.isPending}
                >
                  {createOrder.isPending ? (
                    <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Submitting...</>
                  ) : (
                    "Place Order Request"
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
