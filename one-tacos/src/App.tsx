import { useState, useEffect } from 'react';
import { CartItem, Order } from './types';
import { firebaseService } from './firebase';
import CustomTacoBuilder from './components/CustomTacoBuilder';
import MenuSelector from './components/MenuSelector';
import OrderDashboard from './components/OrderDashboard';
import { 
  ShoppingBag, 
  Utensils, 
  Trash2, 
  Check, 
  AlertCircle, 
  ChefHat, 
  Phone, 
  Clock, 
  MapPin, 
  QrCode,
  Sparkles
} from 'lucide-react';

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<'custom_taco' | 'menu_cards' | 'kitchen_tracking'>('custom_taco');
  
  // Table identification
  const [tableNumber, setTableNumber] = useState<string>('5'); // Default table
  const [isEditingTable, setIsEditingTable] = useState<boolean>(false);
  
  // Cart state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerNote, setCustomerNote] = useState<string>('');
  
  // Real-time server orders state
  const [orders, setOrders] = useState<Order[]>([]);
  
  // Feedback states
  const [isPlacingOrder, setIsPlacingOrder] = useState<boolean>(false);
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);
  const [tableNotice, setTableNotice] = useState<string>('');

  // 1. Extract table number from URL query parameter (?table=X or ?tableNumber=Y) on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tableParam = params.get('table') || params.get('tableNumber') || params.get('t');
    if (tableParam) {
      setTableNumber(tableParam);
      setTableNotice(`✓ Table #${tableParam} détectée depuis l'adresse !`);
      
      // Clear notice after 5 secs
      const timer = setTimeout(() => setTableNotice(''), 6000);
      return () => clearTimeout(timer);
    }
  }, []);

  // 2. Setup real-time database orders subscription listener (re-triggered automatically)
  useEffect(() => {
    const unsubscribe = firebaseService.listenToOrders((serverOrders) => {
      setOrders(serverOrders);
    });
    return () => unsubscribe();
  }, []);

  // 3. Calculation helper functions
  const orderSubtotal = cart.reduce((acc, item) => acc + (item.totalPrice * item.quantity), 0);

  // Cart actions
  const handleAddToCart = (item: CartItem) => {
    setCart(prev => {
      // If item with identical details exists, increment quantity
      const existingIdx = prev.findIndex(i => 
        i.name === item.name && 
        i.customizationDescription === item.customizationDescription
      );
      
      if (existingIdx !== -1) {
        const next = [...prev];
        next[existingIdx].quantity += 1;
        return next;
      }
      return [...prev, item];
    });
  };

  const handleRemoveFromCart = (itemId: string) => {
    setCart(prev => prev.filter(item => item.id !== itemId));
  };

  const handleClearCart = () => {
    setCart([]);
    setCustomerNote('');
  };

  // Submit whole order directly to server / Firebase orders node
  const handlePlaceOrderSubmit = async () => {
    if (cart.length === 0) return;
    if (!tableNumber || tableNumber.trim() === '') {
      alert("S'il vous plaît, indiquez votre numéro de table !");
      setIsEditingTable(true);
      return;
    }

    setIsPlacingOrder(true);
    setPlacedOrderId(null);

    // Build the schema specified by the user
    // { tableNumber: "X", status: "pending", timestamp: 1234, total: X, items: [...] }
    const orderPayload: Order = {
      tableNumber: tableNumber,
      status: 'pending',
      timestamp: Date.now(),
      total: orderSubtotal,
      items: cart.map(item => ({
        name: item.name,
        category: item.categoryName,
        price: item.totalPrice,
        quantity: item.quantity,
        details: item.customizationDescription
      })),
      customerNote: customerNote.trim() || undefined
    };

    try {
      const dbOrderId = await firebaseService.pushOrder(orderPayload);
      setPlacedOrderId(dbOrderId);
      handleClearCart();
      // Auto-focus the kitchen status tracking page so they can watch progress in real-time
      setTimeout(() => {
        setActiveTab('kitchen_tracking');
      }, 500);
    } catch (error) {
      console.error("Order submission failed:", error);
      alert("Une erreur est survenue lors de l'envoi au comptoir. Veuillez réessayer.");
    } finally {
      setIsPlacingOrder(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 relative flex flex-col font-sans">
      
      {/* BACKGROUND PATTERN */}
      <div className="absolute inset-0 tacos-pattern pointer-events-none z-0" />

      {/* HEADER BAR AND CONTACT ELEMENT */}
      <div className="bg-amber-400 text-neutral-950 text-xs font-bold py-1.5 px-4 text-center select-none tracking-wide z-10 flex flex-wrap justify-center items-center gap-x-6 gap-y-1">
        <div className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5 shrink-0" />
          <span>LUNDI AU DIMANCHE: 11H À 23H</span>
        </div>
        <div className="hidden sm:flex items-center gap-1">
          <Phone className="w-3.5 h-3.5 shrink-0" />
          <span>LIGNE COMMANDE: 09 50 09 91 08</span>
        </div>
        <div className="hidden md:flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span>4, RESID. DE LA GARE - 95370 MONTIGNY LES CORMEILLES</span>
        </div>
      </div>

      {/* MAIN CONTAINER */}
      <div className="max-w-7xl w-full mx-auto px-4 md:px-6 py-4 flex-1 flex flex-col z-10">
        
        {/* BRAND IDENTITY HEADER */}
        <header className="flex flex-col md:flex-row items-center justify-between bg-neutral-900 border border-neutral-800 rounded-2xl p-4 md:p-6 mb-6 gap-4 shadow-lg">
          <div className="flex items-center gap-4">
            {/* Round Wings retro design based on image */}
            <div className="w-14 h-14 rounded-full bg-amber-500 border-2 border-dashed border-neutral-950 flex items-center justify-center font-black text-neutral-950 text-2xl shadow-md cursor-default shrink-0">
              1
            </div>
            
            <div className="text-center md:text-left">
              <h1 className="font-display font-black text-2xl md:text-3xl text-orange-500 tracking-tighter flex items-center justify-center md:justify-start gap-2">
                ONE TACOS
                <span className="text-[10px] bg-orange-600/15 text-orange-400 font-sans font-semibold px-2 py-0.5 rounded border border-orange-500/20 tracking-normal text-center">
                  Borne Table & Cuisine
                </span>
              </h1>
              <p className="text-xs text-neutral-400 mt-1">
                La référence de la sauce fromagère maison cuite au feu de bois.
              </p>
            </div>
          </div>

          {/* Table ID visual segment (user requirements) */}
          <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-3 flex items-center justify-between gap-4 w-full md:w-auto shrink-0 shadow-inner">
            <div className="flex items-center gap-2.5">
              <div className="bg-orange-600/20 text-orange-400 p-2 rounded-lg border border-orange-500/10">
                <QrCode className="w-5 h-5" />
              </div>
              <div className="text-left">
                <span className="text-[10px] text-neutral-500 uppercase tracking-widest block font-bold font-mono">Ma Table</span>
                {isEditingTable ? (
                  <input
                    type="text"
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    className="w-16 bg-neutral-900 border border-amber-500 text-white font-bold text-center rounded text-sm py-0.5 focus:outline-none"
                    placeholder="X"
                    autoFocus
                  />
                ) : (
                  <span className="text-base font-display font-black text-amber-500">
                    {tableNumber ? `# ${tableNumber}` : 'Non définie ⚠️'}
                  </span>
                )}
              </div>
            </div>

            <button
              onClick={() => setIsEditingTable(!isEditingTable)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-neutral-900 hover:bg-neutral-800 text-neutral-300 transition-all border border-neutral-800 border-dashed cursor-pointer"
            >
              {isEditingTable ? 'VALIDER ✓' : 'MODIFIER'}
            </button>
          </div>
        </header>

        {/* FEEDBACK WARNING FOR DECTECTED QUERY TABLE */}
        {tableNotice && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl py-2 px-4 mb-4 text-xs font-semibold animate-bounce shadow-md">
            {tableNotice}
          </div>
        )}

        {/* LAYOUT GRID: Left active selector, Right floating Basket/Cart */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT 7 COLUMNS: Ordering interfaces */}
          <main className="lg:col-span-7 xl:col-span-8 space-y-6">
            
            {/* Primary Navigation System */}
            <div className="flex border-b border-neutral-800 pb-px">
              {[
                { id: 'custom_taco', label: '🌯 Compose Ton Tacos', icon: Sparkles },
                { id: 'menu_cards', label: '📋 Cartes & Menus', icon: Utensils },
                { id: 'kitchen_tracking', label: '👨‍🍳 Suivi Cuisine live', count: orders.filter(o => o.tableNumber === tableNumber && o.status !== 'completed').length, icon: ChefHat }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-1 flex justify-center items-center gap-2 py-3 px-4 text-xs font-bold tracking-wider uppercase border-b-2 transition-all relative ${
                    activeTab === tab.id
                      ? 'border-orange-500 text-orange-400'
                      : 'border-transparent text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  <tab.icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                  {tab.count !== undefined && tab.count > 0 && (
                    <span className="w-5 h-5 rounded-full bg-orange-600 text-[10px] text-white font-black flex items-center justify-center animate-pulse">
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Selection Body containers */}
            {activeTab === 'custom_taco' && (
              <CustomTacoBuilder onAddToOrder={handleAddToCart} />
            )}

            {activeTab === 'menu_cards' && (
              <MenuSelector onAddToOrder={handleAddToCart} />
            )}

            {activeTab === 'kitchen_tracking' && (
              <div className="space-y-4">
                <div className="bg-orange-600/10 border border-orange-500/20 rounded-2xl p-4 text-xs text-neutral-300">
                  <h4 className="font-bold text-amber-500 uppercase mb-1">💡 Écran d&apos;affichage de Cuisine</h4>
                  Ici, vous pouvez suivre vos commandes en cuisine et simuler le travail du chef cuisinier. Cliquez sur <strong>&quot;Lancer cuisine&quot;</strong> ou <strong>&quot;Signaler prête&quot;</strong> pour voir l&apos;évolution de votre statut !
                </div>
                <OrderDashboard orders={orders} onRefresh={() => {}} />
              </div>
            )}

          </main>

          {/* RIGHT 5 COLUMNS: Floating Basket/Cart Summary (always visible for ordering confidence) */}
          <aside className="lg:col-span-5 xl:col-span-4 bg-neutral-900 border border-neutral-800 rounded-2xl p-4 shadow-lg sticky top-6 space-y-4">
            
            <div className="flex items-center justify-between border-b border-neutral-800/80 pb-3">
              <h3 className="font-display font-extrabold text-sm text-neutral-100 flex items-center gap-2 uppercase tracking-wide">
                <ShoppingBag className="w-4 h-4 text-orange-500 shrink-0" />
                Mon Panier Table
              </h3>
              {cart.length > 0 && (
                <button
                  onClick={handleClearCart}
                  className="text-xs text-neutral-500 hover:text-red-400 transition-all font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Vider
                </button>
              )}
            </div>

            {cart.length === 0 ? (
              <div className="text-center py-10">
                <Utensils className="w-10 h-10 text-neutral-700 mx-auto mb-2" />
                <h4 className="text-xs font-bold text-neutral-400">Votre panier est vide</h4>
                <p className="text-[11px] text-neutral-500 mt-1 max-w-[200px] mx-auto">
                  Choisissez un tacos personnalisable ou l&apos;un de nos menus signatures pour commencer votre commande.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                
                {/* Cart list */}
                <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                  {cart.map(item => (
                    <div key={item.id} className="bg-neutral-950/60 p-3 rounded-xl border border-neutral-850 flex justify-between gap-3 relative hover:border-neutral-800 transition-all">
                      <div className="flex-1 min-w-0 pr-4">
                        <div className="flex items-start gap-1">
                          <span className="text-[11px] font-bold text-neutral-400 leading-tight">
                            {item.quantity}x
                          </span>
                          <span className="text-xs font-bold text-orange-400 truncate">
                            {item.name}
                          </span>
                        </div>
                        {item.customizationDescription && (
                          <p className="text-[10px] text-neutral-500 mt-1 line-clamp-3 leading-tight italic">
                            {item.customizationDescription}
                          </p>
                        )}
                        <span className="text-[10px] bg-neutral-900 text-neutral-400 border border-neutral-800 px-1.5 py-0.5 rounded mt-1.5 inline-block font-mono">
                          {item.categoryName}
                        </span>
                      </div>
                      
                      <div className="flex flex-col justify-between items-end shrink-0">
                        <span className="text-xs font-bold font-mono text-neutral-200">
                          {(item.totalPrice * item.quantity).toFixed(2)} €
                        </span>
                        
                        <button
                          onClick={() => handleRemoveFromCart(item.id)}
                          className="text-neutral-600 hover:text-red-400 p-1 rounded-md hover:bg-neutral-900 transition-all cursor-pointer mt-2"
                          title="Supprimer l'élément"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Optional Note for kitchen */}
                <div className="space-y-1 pt-2 border-t border-neutral-800/60">
                  <label className="text-[10px] text-neutral-400 font-bold block uppercase tracking-wider">
                    Note pour la cuisine (ex: sans sel, oignons...) :
                  </label>
                  <input
                    type="text"
                    value={customerNote}
                    onChange={(e) => setCustomerNote(e.target.value)}
                    placeholder="Recette personnalisée, emballage séparé..."
                    className="w-full bg-neutral-950 text-neutral-200 text-xs border border-neutral-800 rounded-lg py-2 px-3 focus:outline-none focus:border-orange-500"
                    maxLength={150}
                  />
                </div>

                {/* Subtotal summary */}
                <div className="bg-neutral-950 p-3 rounded-xl border border-neutral-800/60 space-y-1.5 font-mono">
                  <div className="flex justify-between text-xs text-neutral-400">
                    <span>Sous-total</span>
                    <span>{orderSubtotal.toFixed(2)} €</span>
                  </div>
                  <div className="flex justify-between text-xs text-neutral-400">
                    <span>Frais de Table / Service Tacos</span>
                    <span className="text-emerald-500 font-bold">GRATUIT</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-white pt-1.5 border-t border-neutral-800/80">
                    <span>TOTAL TTC</span>
                    <span className="text-amber-500 text-base">
                      {orderSubtotal.toFixed(2)} €
                    </span>
                  </div>
                </div>

                {/* ORDER BUTTON SUBMIT - (AJOUTER À LA COMMANDE) */}
                <button
                  onClick={handlePlaceOrderSubmit}
                  disabled={isPlacingOrder}
                  className={`w-full bg-gradient-to-r from-orange-500 to-red-600 text-white font-display font-black tracking-wide text-xs py-3.5 px-4 rounded-xl transition-all shadow-md shadow-orange-500/10 flex items-center justify-center gap-2 cursor-pointer ${
                    isPlacingOrder ? 'opacity-70 cursor-wait' : 'hover:from-orange-600 hover:to-red-700 active:scale-[0.98]'
                  }`}
                >
                  {isPlacingOrder ? (
                    'ENVOI DE L\'ORDRE...'
                  ) : (
                    <>AJOUTER À LA COMMANDE DE TABLE ({orderSubtotal.toFixed(2)} €)</>
                  )}
                </button>

                <div className="text-[10px] text-center text-neutral-500 flex items-center justify-center gap-1 font-semibold">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                  Pousser direct au node /orders avec Table #{tableNumber}
                </div>

              </div>
            )}

            {/* CONFIRMED PLACED ORDER BOX SUCCESS */}
            {placedOrderId && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl p-3 text-xs flex flex-col gap-2 mt-4 animate-fade-in shadow-md">
                <div className="flex items-center gap-1.5 font-bold">
                  <Check className="w-4 h-4 text-emerald-500 stroke-[3px]" />
                  <span>COMMANDE TRANSMISE AU CHEF !</span>
                </div>
                <p className="text-[10.5px] text-neutral-300 leading-relaxed">
                  Votre commande a bien été enregistrée à la <strong>Table {tableNumber}</strong>. 
                  Vous pouvez désormais suivre sa préparation en direct dans l&apos;onglet <strong>&quot;Suivi Cuisine&quot;</strong>.
                </p>
                <div className="text-[9px] font-mono text-neutral-500 text-right mt-1">
                  ID: {placedOrderId}
                </div>
              </div>
            )}

          </aside>

        </div>

      </div>

      {/* FOOTER BAR */}
      <footer className="bg-neutral-900 border-t border-neutral-800/80 py-4 px-4 text-center mt-auto z-10 font-mono text-[10px] text-neutral-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          <span>&copy; {new Date().getFullYear()} One Tacos - Tous droits réservés.</span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500" /> Real-time Delivery Platform
          </span>
        </div>
      </footer>

    </div>
  );
}
