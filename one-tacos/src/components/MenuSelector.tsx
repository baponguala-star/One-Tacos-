import { useState } from 'react';
import { SIGNATURE_TACOS, FARMERS_TACOS, BOLS, A_PARTAGER, FRITES_ITEMS, DRINKS, DESSERTS } from '../data';
import { CartItem, MenuItemType } from '../types';
import { PlusCircle, ShoppingBag, Zap, Flame, Award, Coffee, RefreshCcw } from 'lucide-react';

interface MenuSelectorProps {
  onAddToOrder: (item: CartItem) => void;
}

export default function MenuSelector({ onAddToOrder }: MenuSelectorProps) {
  const [activeTab, setActiveTab] = useState<'signatures' | 'farmers' | 'bols' | 'pieces' | 'frites' | 'drinks_desserts'>('signatures');

  // Custom size trackers for signatures/farmers
  const [signatureSizes, setSignatureSizes] = useState<Record<string, 'M' | 'L' | 'XL'>>({
    le_montagnard: 'M',
    le_one: 'M',
    chicken_cheesy: 'M'
  });

  const [farmerSizes, setFarmerSizes] = useState<Record<string, 'M' | 'L' | 'XL'>>({
    le_savoureux: 'M',
    le_onctueux: 'M',
    le_abondant: 'M'
  });

  const [selectedDrink, setSelectedDrink] = useState(DRINKS[0]);
  const [selectedDessert, setSelectedDessert] = useState(DESSERTS[0]);

  // Handle signature size toggle
  const handleSignatureSizeChange = (id: string, size: 'M' | 'L' | 'XL') => {
    setSignatureSizes(prev => ({ ...prev, [id]: size }));
  };

  // Handle farmer size toggle
  const handleFarmerSizeChange = (id: string, size: 'M' | 'L' | 'XL') => {
    setFarmerSizes(prev => ({ ...prev, [id]: size }));
  };

  const addSignatureToCart = (item: typeof SIGNATURE_TACOS[0]) => {
    const size = signatureSizes[item.id] || 'M';
    const price = item.prices[size];

    onAddToOrder({
      id: `${item.id}_${size}_${Date.now()}`,
      type: 'signature_taco',
      name: `${item.name} (${size})`,
      categoryName: 'Tacos Signatures',
      basePrice: price,
      totalPrice: price,
      quantity: 1,
      customizationDescription: `Recette Signature | Taille ${size} | ${item.description}`,
      customDetails: {
        size: size
      }
    });
  };

  const addFarmerToCart = (item: typeof FARMERS_TACOS[0]) => {
    const size = farmerSizes[item.id] || 'M';
    const price = item.prices[size];

    onAddToOrder({
      id: `${item.id}_${size}_${Date.now()}`,
      type: 'farmer_taco',
      name: `${item.name} (${size})`,
      categoryName: 'Les Farmers',
      basePrice: price,
      totalPrice: price,
      quantity: 1,
      customizationDescription: `Gamme Farmers | Gratiné | Taille ${size}`,
      customDetails: {
        size: size
      }
    });
  };

  const addBolToCart = (item: typeof BOLS[0]) => {
    onAddToOrder({
      id: `${item.id}_${Date.now()}`,
      type: 'bol',
      name: item.name,
      categoryName: 'Bols',
      basePrice: item.price,
      totalPrice: item.price,
      quantity: 1,
      customizationDescription: item.description
    });
  };

  const addPieceToCart = (item: typeof A_PARTAGER[0]) => {
    onAddToOrder({
      id: `${item.id}_${Date.now()}`,
      type: 'a_partager',
      name: item.name,
      categoryName: 'A Partager / One Finger',
      basePrice: item.price,
      totalPrice: item.price,
      quantity: 1
    });
  };

  const addFriteToCart = (item: typeof FRITES_ITEMS[0]) => {
    onAddToOrder({
      id: `${item.id}_${Date.now()}`,
      type: 'frites',
      name: item.name,
      categoryName: 'Frites Chaudes',
      basePrice: item.price,
      totalPrice: item.price,
      quantity: 1
    });
  };

  const addDrinkToCart = () => {
    onAddToOrder({
      id: `drink_${Date.now()}`,
      type: 'boisson',
      name: `Boisson: ${selectedDrink}`,
      categoryName: 'Boissons',
      basePrice: 1.00,
      totalPrice: 1.00,
      quantity: 1
    });
  };

  const addDessertToCart = () => {
    onAddToOrder({
      id: `dessert_${Date.now()}`,
      type: 'dessert',
      name: `Dessert: ${selectedDessert}`,
      categoryName: 'Desserts Sucrés',
      basePrice: 3.00,
      totalPrice: 3.00,
      quantity: 1
    });
  };

  const addMegaTacosToCart = () => {
    onAddToOrder({
      id: `megatacos_${Date.now()}`,
      type: 'megatacos',
      name: `Mégatacos (2.5KG - 5 Viandes)`,
      categoryName: 'Défi Mégatacos',
      basePrice: 20.00,
      totalPrice: 20.00,
      quantity: 1,
      customizationDescription: 'Le légendaire Tacos de 2.5KG ! Offert si tu le finis en moins d\'une heure.'
    });
  };

  const addKidsMenuToCart = () => {
    onAddToOrder({
      id: `kids_${Date.now()}`,
      type: 'tacos_kids',
      name: `Menu Tacos Kids`,
      categoryName: 'Menu Enfant',
      basePrice: 6.00,
      totalPrice: 6.00,
      quantity: 1,
      customizationDescription: '1 Petit Tacos ou 5 Nuggets, avec Capri-Sun et un Kinder Surprise.'
    });
  };

  return (
    <div id="quick_menu" className="space-y-6">
      
      {/* Menu Categories Tab Links */}
      <div className="flex overflow-x-auto pb-2 -mx-2 px-2 gap-2 scrollbar-thin">
        {[
          { id: 'signatures', label: '⭐ Signatures' },
          { id: 'farmers', label: '🌾 Farmers' },
          { id: 'bols', label: '🥣 Bols' },
          { id: 'pieces', label: '🔥 À Partager' },
          { id: 'frites', label: '🍟 Frites' },
          { id: 'drinks_desserts', label: '🥤 Desserts & Boissons' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`py-2.5 px-4 rounded-xl text-xs font-bold whitespace-nowrap tracking-wide transition-all ${
              activeTab === tab.id
                ? 'bg-amber-500 text-neutral-950 font-extrabold shadow-md shadow-amber-500/10'
                : 'bg-neutral-900 text-neutral-400 hover:bg-neutral-800 border border-neutral-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* RENDER ACTIVE TAB */}
      
      {/* 1. SIGNATURES */}
      {activeTab === 'signatures' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SIGNATURE_TACOS.map(item => {
            const size = signatureSizes[item.id] || 'M';
            const price = item.prices[size];

            return (
              <div key={item.id} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 flex flex-col justify-between hover:border-orange-500/40 transition-all relative">
                
                {item.id === 'le_one' && (
                  <span className="absolute -top-2.5 right-4 bg-orange-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Le Best-Seller</span>
                )}

                <div>
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-display font-extrabold text-base text-amber-500 tracking-tight uppercase flex items-center gap-1">
                      {item.id === 'le_montagnard' && <Flame className="w-4 h-4 text-orange-500 inline" />}
                      {item.id === 'le_one' && <Award className="w-4 h-4 text-orange-500 inline" />}
                      {item.id === 'chicken_cheesy' && <Zap className="w-4 h-4 text-orange-700 font-bold inline" />}
                      {item.name}
                    </h4>
                    <span className="text-sm font-bold text-neutral-100 bg-neutral-950 px-2 py-0.5 rounded-md text-orange-400">
                      {price.toFixed(2)} €
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400 leading-relaxed mb-4">{item.description}</p>
                </div>

                <div>
                  {/* Size Selector for preset */}
                  <div className="flex items-center justify-between gap-2 border-t border-neutral-800/80 pt-3 mt-auto">
                    <div className="flex items-center gap-1.5 bg-neutral-950 p-1 rounded-lg">
                      {(['M', 'L', 'XL'] as const).map(s => (
                        <button
                          key={s}
                          onClick={() => handleSignatureSizeChange(item.id, s)}
                          className={`w-8 h-7 text-xs font-bold rounded-md transition-all ${
                            size === s
                              ? 'bg-amber-500 text-neutral-950'
                              : 'text-neutral-400 hover:text-white'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => addSignatureToCart(item)}
                      className="bg-orange-600 hover:bg-orange-500 active:scale-95 text-white p-2 rounded-xl text-xs font-bold tracking-wide flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <PlusCircle className="w-4 h-4" />
                      AJOUTER
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* 2. FARMERS */}
      {activeTab === 'farmers' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FARMERS_TACOS.map(item => {
            const size = farmerSizes[item.id] || 'M';
            const price = item.prices[size];

            return (
              <div key={item.id} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 flex flex-col justify-between hover:border-orange-500/40 transition-all">
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-display font-bold text-base text-amber-500 uppercase tracking-tight">
                      {item.name}
                    </h4>
                    <span className="text-sm font-bold text-neutral-100 bg-neutral-950 px-2.5 py-1 rounded-md text-orange-400">
                      {price.toFixed(2)} €
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400 leading-relaxed mb-4">{item.description}</p>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 border-t border-neutral-800/80 pt-3 mt-auto">
                    <div className="flex items-center gap-1 bg-neutral-950 p-1 rounded-lg">
                      {(['M', 'L', 'XL'] as const).map(s => (
                        <button
                          key={s}
                          onClick={() => handleFarmerSizeChange(item.id, s)}
                          className={`w-8 h-7 text-xs font-bold rounded-md transition-all ${
                            size === s
                              ? 'bg-amber-500 text-neutral-950'
                              : 'text-neutral-400 hover:text-white'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => addFarmerToCart(item)}
                      className="bg-orange-600 hover:bg-orange-500 active:scale-95 text-white p-2 rounded-xl text-xs font-bold tracking-wide flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <PlusCircle className="w-4 h-4" />
                      AJOUTER
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* 3. BOLS */}
      {activeTab === 'bols' && (
        <div className="space-y-3">
          {/* Bols introduction banner */}
          <div className="bg-neutral-900 border border-orange-500/20 rounded-2xl p-4 flex flex-col sm:flex-row gap-4 items-center">
            <span className="text-4xl">🥣</span>
            <div>
              <h4 className="font-display font-bold text-neutral-100">BOLS SPÉCIAUX (CHIPS & SAUCE)</h4>
              <p className="text-xs text-neutral-400 mt-1">
                La friture géante deOne Tacos ! Un bol croustillant garni à ras-bord de frites, viandes et de notre délicieuse sauce fromagère cuite au grill.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {BOLS.map(bol => (
              <div key={bol.id} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 flex flex-col justify-between hover:border-orange-500/40 transition-all">
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-1">
                    <h5 className="font-display font-semibold text-neutral-100">{bol.name}</h5>
                    <span className="text-sm font-bold text-orange-400">{bol.price.toFixed(2)} €</span>
                  </div>
                  <p className="text-xs text-neutral-400 leading-relaxed">{bol.description}</p>
                </div>
                <button
                  onClick={() => addBolToCart(bol)}
                  className="w-full bg-orange-600 hover:bg-orange-500 active:scale-95 text-white p-2.5 rounded-xl text-xs font-bold tracking-wide flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  AJOUTER AU PANIER
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. PIECES À PARTAGER */}
      {activeTab === 'pieces' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {A_PARTAGER.map(piece => (
              <div key={piece.id} className="bg-neutral-900 border border-neutral-800 rounded-xl p-3 flex flex-col justify-between hover:border-orange-500/30 transition-all">
                <div className="mb-2">
                  <h5 className="font-sans text-xs font-bold text-neutral-200">{piece.name}</h5>
                  <span className="text-xs font-bold font-mono text-amber-500 mt-0.5 block">{piece.price.toFixed(2)} €</span>
                </div>
                <button
                  onClick={() => addPieceToCart(piece)}
                  className="w-full bg-neutral-800 hover:bg-orange-600 hover:text-white text-neutral-300 p-2 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1 text-center"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  AJOUTER
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. FRITES */}
      {activeTab === 'frites' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {FRITES_ITEMS.map(frite => (
            <div key={frite.id} className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 flex items-center justify-between hover:border-orange-500/30 transition-all">
              <div className="flex flex-col">
                <span className="text-sm font-medium text-neutral-100">{frite.name}</span>
                <span className="text-xs text-orange-400 font-bold font-mono mt-0.5">{frite.price.toFixed(2)} €</span>
              </div>
              <button
                onClick={() => addFriteToCart(frite)}
                className="bg-orange-600 hover:bg-orange-500 p-2 rounded-xl text-xs font-bold text-white flex items-center gap-1 transition-all cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                AJOUTER
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 6. DRINKS & DESSERTS */}
      {activeTab === 'drinks_desserts' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* DRINKS FORM */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 shadow-md">
            <h4 className="font-display font-bold text-sm text-yellow-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              🥤 BOISSONS FRAÎCHES (1.00 €)
            </h4>
            
            <div className="space-y-3">
              <div>
                <label className="text-[11px] text-neutral-400 block mb-1">Choisis ta canette ou eau :</label>
                <select
                  value={selectedDrink}
                  onChange={(e) => setSelectedDrink(e.target.value)}
                  className="w-full bg-neutral-950 text-neutral-200 text-xs border border-neutral-800 rounded-xl p-3 focus:border-amber-500 focus:outline-none"
                >
                  {DRINKS.map(drink => (
                    <option key={drink} value={drink}>{drink}</option>
                  ))}
                </select>
              </div>

              <button
                onClick={addDrinkToCart}
                className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs p-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5"
              >
                <PlusCircle className="w-4 h-4" />
                AJOUTER LA BOISSON
              </button>
            </div>
          </div>

          {/* DESSERTS FORM */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 shadow-md">
            <h4 className="font-display font-bold text-sm text-yellow-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              🍰 DESSERTS SUCRÉS (3.00 €)
            </h4>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] text-neutral-400 block mb-1">Choisis ton dessert :</label>
                <select
                  value={selectedDessert}
                  onChange={(e) => setSelectedDessert(e.target.value)}
                  className="w-full bg-neutral-950 text-neutral-200 text-xs border border-neutral-800 rounded-xl p-3 focus:border-amber-500 focus:outline-none"
                >
                  {DESSERTS.map(dessert => (
                    <option key={dessert} value={dessert}>{dessert}</option>
                  ))}
                </select>
              </div>

              <button
                onClick={addDessertToCart}
                className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs p-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5"
              >
                <PlusCircle className="w-4 h-4" />
                AJOUTER LE DESSERT
              </button>
            </div>
          </div>

        </div>
      )}

      {/* SPECIAL ITEMS / OFFERS BADGE */}
      <div className="border border-yellow-500/20 rounded-2xl overflow-hidden mt-8">
        <div className="bg-amber-500/10 p-4 border-b border-yellow-500/20">
          <h4 className="font-display font-extrabold text-sm text-amber-500 uppercase tracking-wider flex items-center gap-2">
            <span>🚀</span> DÉFIS & MENUS SPÉCIAUX
          </h4>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-neutral-800">
          
          {/* Mégatacos */}
          <div className="p-4 bg-neutral-900/50 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-white uppercase bg-neutral-950 px-2 py-0.5 rounded tracking-wide">LE MÉGATACOS</span>
                <span className="text-sm font-bold text-yellow-500 font-mono">20.00 €</span>
              </div>
              <p className="text-[11px] text-neutral-400 mt-2 leading-relaxed">
                2.5KG de plaisir solide : 5 viandes au choix. <strong>OFFERT SI TU LE FINIS EN MOINS D&apos;UNE HEURE !</strong> (Idéal pour les amateurs de sensations fortes).
              </p>
            </div>
            <button
              onClick={addMegaTacosToCart}
              className="mt-4 bg-yellow-500 hover:bg-yellow-600 active:scale-95 text-neutral-950 text-xs font-bold py-2 px-3 rounded-lg w-full text-center tracking-wide"
            >
              TENTER LE DÉFI (20€)
            </button>
          </div>

          {/* Kids Menu */}
          <div className="p-4 bg-neutral-900/50 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-white uppercase bg-neutral-950 px-2 py-0.5 rounded tracking-wide">MENU KIDS</span>
                <span className="text-sm font-bold text-yellow-500 font-mono">6.00 €</span>
              </div>
              <p className="text-[11px] text-neutral-400 mt-2 leading-relaxed">
                Le compromis parfait pour les plus petits : 1 petit tacos ou 5 nuggets dorés, servi avec un Capri-Sun bien frais et la surprise légendaire Kinder Surprise !
              </p>
            </div>
            <button
              onClick={addKidsMenuToCart}
              className="mt-4 bg-orange-600 hover:bg-orange-500 active:scale-95 text-white text-xs font-bold py-2 px-3 rounded-lg w-full text-center tracking-wide"
            >
              AJOUTER MENU ENFANT (6€)
            </button>
          </div>

        </div>
      </div>

    </div>
  );
}
