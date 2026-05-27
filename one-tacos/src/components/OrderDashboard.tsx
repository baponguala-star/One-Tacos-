import { useState, useEffect } from 'react';
import { Order } from '../types';
import { firebaseService } from '../firebase';
import { getDatabase, ref, update, remove } from 'firebase/database';
import { Clock, Play, CheckCircle2, XCircle, Trash2, Shield, Calendar, RefreshCw } from 'lucide-react';

interface OrderDashboardProps {
  orders: Order[];
  onRefresh?: () => void;
}

export default function OrderDashboard({ orders, onRefresh }: OrderDashboardProps) {
  const [filter, setFilter] = useState<'all' | 'pending' | 'preparing' | 'completed'>('all');

  // Handle order status update
  const handleUpdateStatus = async (orderId: string, newStatus: Order['status']) => {
    if (orderId.startsWith('local_')) {
      // Update local storage
      const localOrders = firebaseService.getLocalOrders();
      const idx = localOrders.findIndex(o => o.id === orderId);
      if (idx !== -1) {
        localOrders[idx].status = newStatus;
        localStorage.setItem('one-tacos-local-orders', JSON.stringify(localOrders));
        window.dispatchEvent(new Event('one-tacos-local-orders-updated'));
      }
    } else {
      // Update Firebase Realtime Database
      try {
        if (firebaseService.isConfigured) {
          const db = getDatabase();
          const orderRef = ref(db, `orders/${orderId}`);
          await update(orderRef, { status: newStatus });
        }
      } catch (err) {
        console.error("Failed to update status in Firebase:", err);
        // Fallback update locally
        const localOrders = firebaseService.getLocalOrders();
        const idx = localOrders.findIndex(o => o.id === orderId);
        if (idx !== -1) {
          localOrders[idx].status = newStatus;
          localStorage.setItem('one-tacos-local-orders', JSON.stringify(localOrders));
          window.dispatchEvent(new Event('one-tacos-local-orders-updated'));
        }
      }
    }
    if (onRefresh) onRefresh();
  };

  // Clear all orders helper
  const handleClearAll = () => {
    if (window.confirm("Voulez-vous vraiment vider toutes les commandes de l'historique ?")) {
      firebaseService.clearLocalOrders();
      
      // If firebase is active, we could delete too, but let's clear local storage foremost.
      if (firebaseService.isConfigured) {
        try {
          const db = getDatabase();
          const ordersRef = ref(db, 'orders');
          remove(ordersRef);
        } catch (err) {
          console.error("Failed to clear Firebase node:", err);
        }
      }
      if (onRefresh) onRefresh();
    }
  };

  const filteredOrders = orders.filter(o => {
    if (filter === 'all') return true;
    return o.status === filter;
  });

  const getStatusBadge = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return (
          <span className="bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 uppercase">
            <Clock className="w-3.5 h-3.5" /> En attente
          </span>
        );
      case 'preparing':
        return (
          <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 uppercase animate-pulse">
            <Play className="w-3.5 h-3.5 fill-blue-400" /> Préparation
          </span>
        );
      case 'completed':
        return (
          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 uppercase">
            <CheckCircle2 className="w-3.5 h-3.5" /> Prête
          </span>
        );
      case 'cancelled':
        return (
          <span className="bg-neutral-800 text-neutral-400 border border-neutral-700 px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 uppercase">
            <XCircle className="w-3.5 h-3.5" /> Annulée
          </span>
        );
    }
  };

  return (
    <div id="orders_dashboard" className="space-y-6 pt-2">
      
      {/* DB Connection Health indicator */}
      <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className={`w-3 h-3 rounded-full ${firebaseService.isConfigured ? 'bg-emerald-500 animate-ping' : 'bg-amber-500'}`} />
            <h4 className="font-display font-extrabold text-neutral-100 uppercase tracking-wide text-xs">
              MOTEUR DE SYNCHRONISATION
            </h4>
          </div>
          <p className="text-xs text-neutral-400 mt-1">{firebaseService.connectionMessage}</p>
        </div>
        
        <div className="flex gap-2">
          {firebaseService.isConfigured && (
            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-full text-[10px] font-mono">
              DB Rules Enabled
            </span>
          )}
          <button 
            onClick={handleClearAll}
            className="bg-neutral-800 hover:bg-red-950 hover:text-red-400 text-neutral-400 py-1.5 px-3 rounded-xl text-xs font-medium flex items-center gap-1 transition-all border border-neutral-700 shrink-0 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" /> Vider
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex bg-neutral-950 p-1 rounded-xl gap-1 border border-neutral-800">
        {[
          { id: 'all', label: 'Toutes' },
          { id: 'pending', label: '⏳ En attente' },
          { id: 'preparing', label: '🔥 En Cuisine' },
          { id: 'completed', label: '✅ Prêtes' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id as any)}
            className={`flex-1 text-center py-2 rounded-lg text-xs font-bold transition-all ${
              filter === tab.id
                ? 'bg-orange-600 text-white shadow'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* List of orders */}
      {filteredOrders.length === 0 ? (
        <div className="text-center py-12 bg-neutral-900/40 border border-dashed border-neutral-800 rounded-2xl">
          <Calendar className="w-12 h-12 text-neutral-600 mx-auto mb-3" />
          <h5 className="font-bold text-neutral-300">Aucune commande trouvée</h5>
          <p className="text-xs text-neutral-500 mt-1 max-w-sm mx-auto">
            Sélectionnez un tacos dans le menu, indiquez votre table, puis cliquez sur &quot;Ajouter à la commande&quot; pour la tester en direct.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredOrders.map(order => (
            <div key={order.id} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 shadow-md flex flex-col md:flex-row justify-between gap-4">
              
              {/* Order Info Left */}
              <div className="space-y-3 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-display font-extrabold text-white bg-neutral-950 px-2.5 py-1 rounded-lg border border-neutral-800">
                    🍔 Table #{order.tableNumber || '?'}
                  </span>
                  
                  {getStatusBadge(order.status)}

                  <span className="text-[10px] text-neutral-400 font-mono flex items-center gap-1 bg-neutral-950/60 px-2 py-0.5 rounded">
                    ID: {order.id?.substring(0, 10)}...
                  </span>
                </div>

                {/* Items */}
                <div className="space-y-2 bg-neutral-950/40 p-3 rounded-xl border border-neutral-800/60">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="text-xs text-neutral-300 flex justify-between gap-4 items-start py-1 border-b border-neutral-800/30 last:border-0 last:pb-0">
                      <div>
                        <span className="text-orange-500 font-bold">{item.quantity}x</span> {item.name} 
                        <span className="text-[10px] text-neutral-500 bg-neutral-900 px-1.5 py-0.5 rounded-md ml-1.5 font-mono">{item.category}</span>
                        {item.details && (
                          <p className="text-[10px] text-neutral-400 mt-0.5 leading-relaxed italic">{item.details}</p>
                        )}
                      </div>
                      <span className="font-semibold text-neutral-200 font-mono">{(item.price * item.quantity).toFixed(2)} €</span>
                    </div>
                  ))}
                </div>

                {order.customerNote && (
                  <p className="text-[11px] bg-red-950/20 border border-red-500/15 text-neutral-300 rounded-lg p-2 leading-relaxed">
                    📝 <strong>Note Client :</strong> {order.customerNote}
                  </p>
                )}

                <div className="text-[10px] text-neutral-500 flex items-center gap-1 font-mono">
                  Envoyé le {new Date(order.timestamp).toLocaleString('fr-FR')}
                </div>
              </div>

              {/* Action Buttons Right */}
              <div className="md:w-44 flex flex-row md:flex-col justify-between items-end gap-2 shrink-0 border-t md:border-t-0 md:border-l border-neutral-800/80 pt-3 md:pt-0 md:pl-4">
                <div className="text-right flex flex-col justify-center">
                  <span className="text-[10px] text-neutral-400 block uppercase font-mono">Total de la commande</span>
                  <span className="text-base font-display font-black text-amber-500 font-mono">
                    {order.total.toFixed(2)} €
                  </span>
                </div>

                <div className="flex md:flex-col gap-1.5 w-full mt-auto">
                  {order.status === 'pending' && (
                    <button
                      onClick={() => handleUpdateStatus(order.id!, 'preparing')}
                      className="flex-1 w-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs py-2 px-3 rounded-xl transition-all cursor-pointer"
                    >
                       lancer cuisine
                    </button>
                  )}
                  {order.status === 'preparing' && (
                    <button
                      onClick={() => handleUpdateStatus(order.id!, 'completed')}
                      className="flex-1 w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2 px-3 rounded-xl transition-all cursor-pointer animate-pulse"
                    >
                      ✔ signaler prête
                    </button>
                  )}
                  {order.status !== 'completed' && order.status !== 'cancelled' && (
                    <button
                      onClick={() => handleUpdateStatus(order.id!, 'cancelled')}
                      className="bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-red-400 font-bold text-[10px] py-1 px-2 rounded-xl transition-all cursor-pointer"
                    >
                      Annuler
                    </button>
                  )}
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}
