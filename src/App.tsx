import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag, ArrowRight, Star, Plus, Minus, Trash2, CheckCircle } from 'lucide-react';
import Navbar from './components/Navbar';
import AIChat from './components/AIChat';
import { Product, CartItem, Order } from './types';
import { MOCK_PRODUCTS } from './constants';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { collection, addDoc, query, where, onSnapshot, doc, setDoc, getDoc, getDocFromServer } from 'firebase/firestore';

// --- Components ---

const Hero = () => (
  <section className="relative h-[400px] flex items-center justify-center overflow-hidden mx-10 mt-32 rounded-2xl">
    <div className="absolute inset-0 z-0">
      <div className="absolute inset-0 bg-gradient-to-r from-[#1a1a1a] to-[#2a2a2a]" />
      <div className="absolute right-[-20px] bottom-[-20px] w-[300px] h-[300px] bg-[radial-gradient(circle,_var(--color-accent)_0%,_transparent_70%)] opacity-10" />
    </div>
    
    <div className="relative z-10 text-center px-10 max-w-4xl">
      <motion.h1 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-5xl md:text-7xl font-serif mb-4"
      >
        The Noir Edition
      </motion.h1>
      <motion.p 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-sm text-text-secondary mb-8 max-w-lg mx-auto"
      >
        Discover our curated collection of luxury essentials designed for intimacy and elevated wellness.
      </motion.p>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="flex flex-col sm:flex-row items-center justify-center gap-4"
      >
        <Link to="/products" className="luxury-button luxury-button-primary">
          Explore Collection
        </Link>
      </motion.div>
    </div>
  </section>
);

interface ProductCardProps {
  key?: React.Key;
  product: Product;
  onAddToCart: (p: Product) => void;
}

const ProductCard = ({ product, onAddToCart }: ProductCardProps) => (
  <motion.div 
    layout
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    className="luxury-card p-3"
  >
    <Link to={`/product/${product.id}`} className="block aspect-square overflow-hidden rounded mb-4 bg-[#1e1e1e] flex items-center justify-center text-white/5 text-4xl">
      {product.images[0] ? (
        <img 
          src={product.images[0]} 
          alt={product.name} 
          className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
          referrerPolicy="no-referrer"
        />
      ) : (
        <span>✦</span>
      )}
    </Link>
    <div className="product-info">
      <h3 className="text-sm font-medium mb-1">{product.name}</h3>
      <p className="text-text-secondary text-[12px] mb-2 line-clamp-1">{product.category}</p>
      <div className="flex items-center justify-between">
        <span className="text-accent font-bold text-lg tracking-tight">${product.price}</span>
        <button 
          onClick={() => onAddToCart(product)}
          className="p-1.5 text-text-secondary hover:text-accent transition-colors"
        >
          <Plus size={18} />
        </button>
      </div>
    </div>
  </motion.div>
);

const Home = ({ onAddToCart }: { onAddToCart: (p: Product) => void }) => (
  <div>
    <Hero />
    <section className="max-w-7xl mx-auto px-10 py-20">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-xl font-serif tracking-wider">Curated Picks</h2>
        <Link to="/products" className="text-[12px] text-accent border-b border-accent hover:opacity-80 transition-opacity">
          View All
        </Link>
      </div>
      <div className="flex gap-3 mb-8 overflow-x-auto pb-2">
        {['All', 'Wellness', 'Apparel', 'Accessories'].map(cat => (
          <button key={cat} className={`tab ${cat === 'All' ? 'tab-active' : ''}`}>
            {cat}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {MOCK_PRODUCTS.filter(p => p.isFeatured).map(product => (
          <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
        ))}
      </div>
    </section>
  </div>
);

const ProductList = ({ onAddToCart }: { onAddToCart: (p: Product) => void }) => {
  const [searchParams] = useSearchParams();
  const category = searchParams.get('category');
  
  const filteredProducts = category 
    ? MOCK_PRODUCTS.filter(p => p.category === category)
    : MOCK_PRODUCTS;

  return (
    <div className="pt-32 pb-24 max-w-7xl mx-auto px-6">
      <h1 className="text-5xl font-serif mb-12">{category || 'All Products'}</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {filteredProducts.map(product => (
          <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
        ))}
      </div>
    </div>
  );
};

const Cart = ({ cart, updateQuantity, removeFromCart }: { 
  cart: CartItem[], 
  updateQuantity: (id: string, delta: number) => void,
  removeFromCart: (id: string) => void
}) => {
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (cart.length === 0) {
    return (
      <div className="pt-48 pb-24 text-center">
        <ShoppingBag size={64} className="mx-auto mb-6 text-white/20" />
        <h2 className="text-3xl font-serif mb-4">Your cart is empty</h2>
        <Link to="/products" className="luxury-button luxury-button-primary inline-flex">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 max-w-4xl mx-auto px-6">
      <h1 className="text-5xl font-serif mb-12">Your Cart</h1>
      <div className="space-y-6 mb-12">
        {cart.map(item => (
          <div key={item.id} className="luxury-card p-6 flex items-center gap-6">
            <img src={item.images[0]} alt={item.name} className="w-24 h-24 object-cover rounded-xl" referrerPolicy="no-referrer" />
            <div className="flex-1">
              <h3 className="font-medium text-lg">{item.name}</h3>
              <p className="text-accent font-bold">${item.price}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3 bg-zinc-800 rounded-full px-3 py-1">
                <button onClick={() => updateQuantity(item.id, -1)} className="hover:text-white/60"><Minus size={16} /></button>
                <span className="w-4 text-center font-medium">{item.quantity}</span>
                <button onClick={() => updateQuantity(item.id, 1)} className="hover:text-white/60"><Plus size={16} /></button>
              </div>
              <button onClick={() => removeFromCart(item.id)} className="text-red-500/60 hover:text-red-500 transition-colors">
                <Trash2 size={20} />
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="luxury-card p-8">
        <div className="flex justify-between items-center mb-8">
          <span className="text-xl text-white/60">Subtotal</span>
          <span className="text-3xl font-serif text-accent font-bold">${total.toFixed(2)}</span>
        </div>
        <Link to="/checkout" className="luxury-button luxury-button-primary w-full">
          Proceed to Checkout
        </Link>
      </div>
    </div>
  );
};

const Checkout = ({ cart, onOrderComplete }: { cart: CartItem[], onOrderComplete: () => void }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCheckout = async () => {
    setIsProcessing(true);
    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Save order to Firestore
    if (auth.currentUser) {
      try {
        await addDoc(collection(db, 'orders'), {
          userId: auth.currentUser.uid,
          items: cart.map(i => ({ productId: i.id, name: i.name, price: i.price, quantity: i.quantity })),
          totalAmount: total,
          status: 'pending',
          createdAt: new Date()
        });
      } catch (e) {
        console.error("Error saving order:", e);
      }
    }

    setIsProcessing(false);
    setIsSuccess(true);
    onOrderComplete();
  };

  if (isSuccess) {
    return (
      <div className="pt-48 pb-24 text-center max-w-md mx-auto px-6">
        <CheckCircle size={64} className="mx-auto mb-6 text-green-500" />
        <h2 className="text-4xl font-serif mb-4">Order Confirmed</h2>
        <p className="text-white/60 mb-8">Thank you for your purchase. Your order is being processed and will be with you soon.</p>
        <Link to="/" className="luxury-button luxury-button-primary w-full">
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 max-w-4xl mx-auto px-6">
      <h1 className="text-5xl font-serif mb-12">Checkout</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="space-y-8">
          <div className="space-y-4">
            <h3 className="text-xl font-medium">Shipping Information</h3>
            <input type="text" placeholder="Full Name" className="luxury-input w-full" />
            <input type="email" placeholder="Email Address" className="luxury-input w-full" />
            <input type="text" placeholder="Street Address" className="luxury-input w-full" />
            <div className="grid grid-cols-2 gap-4">
              <input type="text" placeholder="City" className="luxury-input w-full" />
              <input type="text" placeholder="Zip Code" className="luxury-input w-full" />
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-xl font-medium">Payment Method</h3>
            <div className="luxury-card p-4 border-white/30 bg-white/5">
              <p className="text-sm font-medium">Credit Card (Mock)</p>
              <p className="text-xs text-white/40">Secure processing via Stripe</p>
            </div>
          </div>
        </div>
        <div>
          <div className="luxury-card p-8 sticky top-32">
            <h3 className="text-xl font-medium mb-6">Order Summary</h3>
            <div className="space-y-4 mb-8">
              {cart.map(item => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-white/60">{item.name} x {item.quantity}</span>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-white/10 pt-6 mb-8">
              <div className="flex justify-between items-center">
                <span className="text-lg text-white/60">Total</span>
                <span className="text-2xl font-serif text-accent font-bold">${total.toFixed(2)}</span>
              </div>
            </div>
            <button 
              onClick={handleCheckout}
              disabled={isProcessing}
              className="luxury-button luxury-button-primary w-full disabled:opacity-50"
            >
              {isProcessing ? 'Processing...' : `Pay $${total.toFixed(2)}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if(error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration. ");
        }
      }
    }
    testConnection();

    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) {
        // Fetch orders
        const q = query(collection(db, 'orders'), where('userId', '==', u.uid));
        onSnapshot(q, (snapshot) => {
          const o = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
          setOrders(o);
        });
      }
    });
    return () => unsubscribe();
  }, []);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (e) {
      console.error("Login failed:", e);
    }
  };

  return (
    <Router>
      <div className="min-h-screen bg-black text-white selection:bg-white selection:text-black">
        <Navbar cartCount={cart.reduce((s, i) => s + i.quantity, 0)} />
        
        <main>
          <Routes>
            <Route path="/" element={<Home onAddToCart={addToCart} />} />
            <Route path="/products" element={<ProductList onAddToCart={addToCart} />} />
            <Route path="/cart" element={<Cart cart={cart} updateQuantity={updateQuantity} removeFromCart={removeFromCart} />} />
            <Route path="/checkout" element={<Checkout cart={cart} onOrderComplete={() => setCart([])} />} />
            <Route path="/profile" element={
              <div className="pt-32 pb-24 max-w-4xl mx-auto px-6">
                <h1 className="text-5xl font-serif mb-12">Profile</h1>
                {user ? (
                  <div className="space-y-12">
                    <div className="luxury-card p-8 flex items-center gap-8">
                      <img src={user.photoURL} alt={user.displayName} className="w-24 h-24 rounded-full" />
                      <div>
                        <h2 className="text-2xl font-medium">{user.displayName}</h2>
                        <p className="text-white/50">{user.email}</p>
                        <button onClick={() => signOut(auth)} className="text-sm text-red-500 hover:underline mt-2">Sign Out</button>
                      </div>
                    </div>
                    <div>
                      <h3 className="text-2xl font-serif mb-6">Order History</h3>
                      <div className="space-y-4">
                        {orders.length > 0 ? orders.map(order => (
                          <div key={order.id} className="luxury-card p-6 flex justify-between items-center">
                            <div>
                              <p className="text-sm text-white/40">Order #{order.id.slice(0, 8)}</p>
                              <p className="font-medium">{order.items.length} items • ${order.totalAmount.toFixed(2)}</p>
                            </div>
                            <span className="px-3 py-1 bg-white/10 rounded-full text-xs uppercase tracking-widest">
                              {order.status}
                            </span>
                          </div>
                        )) : (
                          <p className="text-white/40 italic">No orders yet.</p>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-24">
                    <h2 className="text-2xl mb-8">Sign in to view your profile and orders</h2>
                    <button onClick={handleLogin} className="luxury-button luxury-button-primary mx-auto">
                      Sign in with Google
                    </button>
                  </div>
                )}
              </div>
            } />
          </Routes>
        </main>

        <AIChat />

        <footer className="border-t border-white/5 py-20 bg-zinc-950">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12">
            <div className="col-span-1 md:col-span-2">
              <h2 className="text-3xl font-display mb-6 tracking-tighter">AURA</h2>
              <p className="text-white/40 max-w-sm">
                Redefining adult lifestyle through sophisticated design and mindful wellness.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest mb-6">Shop</h4>
              <ul className="space-y-4 text-sm text-white/50">
                <li><Link to="/products" className="hover:text-white transition-colors">All Products</Link></li>
                <li><Link to="/products?category=Wellness" className="hover:text-white transition-colors">Wellness</Link></li>
                <li><Link to="/products?category=Apparel" className="hover:text-white transition-colors">Apparel</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest mb-6">Support</h4>
              <ul className="space-y-4 text-sm text-white/50">
                <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Shipping & Returns</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              </ul>
            </div>
          </div>
          <div className="max-w-7xl mx-auto px-6 mt-20 pt-8 border-t border-white/5 text-[10px] text-white/20 uppercase tracking-[0.2em] flex justify-between">
            <span>© 2026 Aura Lifestyle</span>
            <span>Designed for Intimacy</span>
          </div>
        </footer>
      </div>
    </Router>
  );
}
