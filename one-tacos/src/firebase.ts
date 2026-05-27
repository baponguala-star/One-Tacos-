import { initializeApp, getApps, getApp } from 'firebase/app';
import { getDatabase, ref, push, onValue, set } from 'firebase/database';
import { Order } from './types';

const metaEnv = (import.meta as any).env || {};

// Read configuration from environment variables
const firebaseConfig = {
  apiKey: metaEnv.VITE_FIREBASE_API_KEY || "",
  authDomain: metaEnv.VITE_FIREBASE_AUTH_DOMAIN || "",
  databaseURL: metaEnv.VITE_FIREBASE_DATABASE_URL || "",
  projectId: metaEnv.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: metaEnv.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: metaEnv.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: metaEnv.VITE_FIREBASE_APP_ID || ""
};

// Check if Firebase configs are actually filled (at least API key/URL / ProjectID)
const isFirebaseConfigured = !!(
  firebaseConfig.apiKey && 
  firebaseConfig.databaseURL
);

let db: any = null;
let useLocalFallback = true;
let connectionMessage = "Using local storage database (Firebase credentials not in .env yet)";

if (isFirebaseConfigured) {
  try {
    const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    db = getDatabase(app);
    useLocalFallback = false;
    connectionMessage = `Live Realtime Database linked! Project: ${firebaseConfig.projectId}`;
  } catch (err) {
    console.warn("Firebase initialization failed, falling back to Local Storage:", err);
    useLocalFallback = true;
    connectionMessage = "Fallback to local storage due to Firebase startup error.";
  }
} else {
  console.log("Firebase credentials not configured yet. Using localStorage mock database for order visualization.");
}

// Ensure local storage has a default empty list of orders if none exist
if (!localStorage.getItem('one-tacos-local-orders')) {
  localStorage.setItem('one-tacos-local-orders', JSON.stringify([]));
}

export const firebaseService = {
  isConfigured: !useLocalFallback,
  connectionMessage,
  dbConfig: firebaseConfig,

  async pushOrder(order: Order): Promise<string> {
    const freshOrder = {
      ...order,
      timestamp: Date.now(),
      status: 'pending' as const
    };

    if (!useLocalFallback && db) {
      try {
        const ordersRef = ref(db, 'orders');
        const newOrderRef = push(ordersRef);
        const orderId = newOrderRef.key || Math.random().toString(36).substring(2);
        
        await set(newOrderRef, {
          ...freshOrder,
          id: orderId
        });
        
        // Also save a copy locally for offline visibility / convenience
        const localOrders = this.getLocalOrders();
        localOrders.unshift({ ...freshOrder, id: orderId });
        localStorage.setItem('one-tacos-local-orders', JSON.stringify(localOrders));

        return orderId;
      } catch (error) {
        console.error("Firebase Realtime Database write failed, saving locally:", error);
        return this.saveOrderLocally(freshOrder);
      }
    } else {
      return this.saveOrderLocally(freshOrder);
    }
  },

  saveOrderLocally(order: Order): string {
    const orderId = 'local_' + Math.random().toString(36).substring(2, 9);
    const orderWithId = { ...order, id: orderId };
    const localOrders = this.getLocalOrders();
    localOrders.unshift(orderWithId);
    localStorage.setItem('one-tacos-local-orders', JSON.stringify(localOrders));
    
    // Fire a custom event to update listening components in the same window
    window.dispatchEvent(new Event('one-tacos-local-orders-updated'));
    return orderId;
  },

  getLocalOrders(): Order[] {
    const raw = localStorage.getItem('one-tacos-local-orders');
    try {
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  listenToOrders(callback: (orders: Order[]) => void): () => void {
    if (!useLocalFallback && db) {
      const ordersRef = ref(db, 'orders');
      
      // Setup firebase snapshot listener
      const unsubscribe = onValue(ordersRef, (snapshot) => {
        const val = snapshot.val();
        if (val) {
          // Convert firebase object format (id: data) to array
          const ordersArray: Order[] = Object.keys(val).map(key => ({
            ...val[key],
            id: key
          }));
          // Sort by timestamp desc (newest first)
          ordersArray.sort((a, b) => b.timestamp - a.timestamp);
          callback(ordersArray);
        } else {
          callback([]);
        }
      }, (err) => {
        console.error("Firebase subscription error, using local fallback stream:", err);
        callback(this.getLocalOrders());
      });

      return () => unsubscribe();
    } else {
      // Return static list + configure simple local state event listener
      const handleUpdate = () => {
        callback(this.getLocalOrders());
      };
      
      window.addEventListener('one-tacos-local-orders-updated', handleUpdate);
      // Fire initial callback
      callback(this.getLocalOrders());

      return () => {
        window.removeEventListener('one-tacos-local-orders-updated', handleUpdate);
      };
    }
  },

  // Helper to clear local orders
  clearLocalOrders() {
    localStorage.setItem('one-tacos-local-orders', JSON.stringify([]));
    window.dispatchEvent(new Event('one-tacos-local-orders-updated'));
  }
};
