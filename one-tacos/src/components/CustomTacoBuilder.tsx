import { useState, useEffect } from 'react';
import { TACO_SIZES, MEATS, SAUCES, GRATIN_CHEESES, GRATIN_GARNITURES, EXTRA_TOPPINGS } from '../data';
import { CartItem } from '../types';
import { Check, Info, ShieldCheck, HelpCircle } from 'lucide-react';

interface CustomTacoBuilderProps {
  onAddToOrder: (item: CartItem) => void;
}

export default function CustomTacoBuilder({ onAddToOrder }: CustomTacoBuilderProps) {
  // Taco attributes
  const [selectedSize, setSelectedSize] = useState<'M' | 'L' | 'XL' | 'XXL'>('M');
  const [selectedMeats, setSelectedMeats] = useState<string[]>([]);
  const [selectedSauces, setSelectedSauces] = useState<string[]>([]);
  
  // Gratin option state
  const [hasGratin, setHasGratin] = useState(false);
  const [gratinCheese, setGratinCheese] = useState<'Cheddar' | 'Raclette' | 'Emmental' | 'Mozza'>('Cheddar');
  const [gratinGarniture, setGratinGarniture] = useState<string | null>(null);

  // Extras state
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);

  // Prices computed
  const [currentTotalPrice, setCurrentTotalPrice] = useState<number>(7.00);

  const activeSizeInfo = TACO_SIZES.find(s => s.id === selectedSize)!;

  // Auto adjustment of meats when size changes
  useEffect(() => {
    const maxMeats = activeSizeInfo.meatCount;
    if (selectedMeats.length > maxMeats) {
      setSelectedMeats(selectedMeats.slice(0, maxMeats));
    }
  }, [selectedSize]);

  // Handle price dynamic calculation
  useEffect(() => {
    let price = activeSizeInfo.price;

    // Premium meat extras (+1€ for Tenders)
    selectedMeats.forEach(meatId => {
      const meatMatch = MEATS.find(m => m.id === meatId);
      if (meatMatch && meatMatch.isExtraPrice) {
        price += meatMatch.premiumPrice || 1.00;
      }
    });

    // Gratiné pricing base: M/L is +1.00€, XL/XXL is +2.00€
    if (hasGratin) {
      const gratinCost = (selectedSize === 'M' || selectedSize === 'L') ? 1.00 : 2.00;
      price += gratinCost;

      // Extra garniture on top of gratin: +0.50€
      if (gratinGarniture) {
        price += 0.50;
      }
    }

    // Extras / Choisis ton plus
    selectedExtras.forEach(extraName => {
      const extraMatch = EXTRA_TOPPINGS.find(t => t.name === extraName);
      if (extraMatch) {
        price += extraMatch.price;
      }
    });

    setCurrentTotalPrice(price);
  }, [selectedSize, selectedMeats, hasGratin, gratinGarniture, selectedExtras]);

  // Toggle meat choice with ceiling check
  const handleToggleMeat = (meatId: string) => {
    const maxMeats = activeSizeInfo.meatCount;
    setSelectedMeats(prev => {
      if (prev.includes(meatId)) {
        return prev.filter(id => id !== meatId);
      } else {
        if (prev.length < maxMeats) {
          return [...prev, meatId];
        } else if (maxMeats === 1) {
          return [meatId]; // directly swap if single choice
        }
        return prev;
      }
    });
  };

  // Toggle sauces - limit of e.g. 3 sauces
  const handleToggleSauce = (sauceName: string) => {
    setSelectedSauces(prev => {
      if (prev.includes(sauceName)) {
        return prev.filter(name => name !== sauceName);
      } else {
        if (prev.length < 3) {
          return [...prev, sauceName];
        }
        return prev;
      }
    });
  };

  // Toggle Extras
  const handleToggleExtra = (extraName: string) => {
    setSelectedExtras(prev => {
      if (prev.includes(extraName)) {
        return prev.filter(name => name !== extraName);
      } else {
        return [...prev, extraName];
      }
    });
  };

  // Handle ADD TO ORDER
  const handleAddToCart = () => {
    // Generate description list
    const meatsNameString = selectedMeats.map(m => MEATS.find(item => item.id === m)?.name || m).join(', ');
    const saucesNameString = ['Sauce Fromagère', ...selectedSauces].join(', ');
    
    let description = `Taille ${selectedSize} (${meatsNameString || 'Sans viande'}) | ${saucesNameString}`;
    
    if (hasGratin) {
      description += ` | Gratiné ${gratinCheese}`;
      if (gratinGarniture) {
        description += ` (+ ${gratinGarniture})`;
      }
    }

    if (selectedExtras.length > 0) {
      description += ` | Extras: ${selectedExtras.join(', ')}`;
    }

    const cartItem: CartItem = {
      id: 'custom_' + Date.now().toString(),
      type: 'custom_taco',
      name: `Tacos Perso ${selectedSize}`,
      categoryName: 'Compose Ton Tacos',
      basePrice: activeSizeInfo.price,
      totalPrice: currentTotalPrice,
      quantity: 1,
      customizationDescription: description,
      customDetails: {
        size: selectedSize,
        meats: selectedMeats.map(m => MEATS.find(item => item.id === m)?.name || m),
        sauces: ['Sauce Fromagère', ...selectedSauces],
        gratin: hasGratin ? gratinCheese : undefined,
        gratinGarniture: (hasGratin && gratinGarniture) ? gratinGarniture : undefined,
        extras: selectedExtras
      }
    };

    onAddToOrder(cartItem);

    // Reset some selections
    setSelectedMeats([]);
    setSelectedSauces([]);
    setHasGratin(false);
    setGratinGarniture(null);
    setSelectedExtras([]);
  };

  return (
    <div id="taco_composer" className="space-y-6 pt-2">
      
      {/* 1. SIZE SELECTOR */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-display font-bold text-lg text-amber-500 uppercase tracking-wide flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-amber-500 text-neutral-900 text-xs flex items-center justify-center font-bold">1</span>
            Choisis ta taille
          </h3>
          <span className="text-xs text-neutral-400 bg-neutral-800 px-2 py-1 rounded">Obligatoire</span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {TACO_SIZES.map(item => (
            <button
              key={item.id}
              onClick={() => setSelectedSize(item.id)}
              className={`p-3 rounded-xl flex flex-col items-center justify-center border transition-all relative ${
                selectedSize === item.id
                  ? 'bg-orange-600/20 border-orange-500 text-orange-400 font-bold scale-[1.02] shadow-sm shadow-orange-500/10'
                  : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:bg-neutral-800'
              }`}
            >
              <span className="text-xs text-orange-500 font-mono tracking-widest">{item.id}</span>
              <span className="text-sm font-semibold whitespace-nowrap">{item.label}</span>
              <span className="text-xs mt-1 text-neutral-400 font-bold">{item.price.toFixed(2)} €</span>
              
              {selectedSize === item.id && (
                <span className="absolute top-2 right-2 w-3 h-3 bg-orange-500 rounded-full flex items-center justify-center text-[8px] text-white">✓</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* 2. MEAT SELECTOR */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <h3 className="font-display font-bold text-base text-amber-500 uppercase tracking-wide flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-amber-500 text-neutral-900 text-xs flex items-center justify-center font-bold">2</span>
            Choisis ta viande
          </h3>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-orange-600/10 text-orange-400 border border-orange-600/20">
            {selectedMeats.length} sur {activeSizeInfo.meatCount} viande(s) sélectionnée(s)
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
          {MEATS.map(meat => {
            const isSelected = selectedMeats.includes(meat.id);
            const isMaxMeats = selectedMeats.length >= activeSizeInfo.meatCount;
            const isDisabled = !isSelected && isMaxMeats;

            return (
              <button
                key={meat.id}
                onClick={() => handleToggleMeat(meat.id)}
                disabled={isDisabled && activeSizeInfo.meatCount > 1}
                className={`p-2.5 rounded-xl border text-left text-xs transition-all flex items-center justify-between ${
                  isSelected
                    ? 'bg-orange-600/10 border-orange-500/80 text-orange-300 font-medium'
                    : isDisabled && activeSizeInfo.meatCount > 1
                      ? 'bg-neutral-950 border-neutral-900 text-neutral-600 cursor-not-allowed'
                      : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:bg-neutral-800'
                }`}
              >
                <div className="flex flex-col">
                  <span>{meat.name}</span>
                  {meat.isExtraPrice && (
                    <span className="text-[10px] text-yellow-400 font-bold">+1.00 €</span>
                  )}
                </div>
                {isSelected && (
                  <Check className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
        <p className="text-[11px] text-neutral-400 mt-2 flex items-center gap-1">
          <Info className="w-3 h-3 text-amber-500 inline" />
          Les Tenders ont un supplément de +1€ comme indiqué sur le menu original.
        </p>
      </div>

      {/* 3. SAUCE SELECTOR */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <h3 className="font-display font-bold text-base text-amber-500 uppercase tracking-wide flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-amber-500 text-neutral-900 text-xs flex items-center justify-center font-bold">3</span>
            Choisis ta sauce
          </h3>
          <span className="text-xs bg-neutral-800 text-neutral-300 px-2 py-1 rounded">Sauces secondaires (Max 3)</span>
        </div>

        {/* Mandatory sauce status banner */}
        <div className="bg-amber-500/10 border border-amber-500/20 text-yellow-500 rounded-xl p-2.5 mb-3 text-xs flex items-center gap-2">
          <div className="w-5 h-5 rounded-md bg-amber-500 text-neutral-950 font-bold flex items-center justify-center text-[10px]">OBLI</div>
          <div>
            <strong>SAUCE FROMAGÈRE :</strong> Toujours incluse par défaut dans ton Tacos selon la recette de la maison !
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
          {SAUCES.map(sauce => {
            const isSelected = selectedSauces.includes(sauce);
            return (
              <button
                key={sauce}
                onClick={() => handleToggleSauce(sauce)}
                className={`p-2.5 rounded-xl border text-left text-xs transition-all flex items-center justify-between ${
                  isSelected
                    ? 'bg-orange-600/10 border-orange-500/80 text-orange-300 font-medium'
                    : selectedSauces.length >= 3
                      ? 'bg-neutral-950 border-neutral-900 text-neutral-600 cursor-not-allowed'
                      : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:bg-neutral-800'
                }`}
              >
                <span>{sauce}</span>
                {isSelected && (
                  <Check className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. GRATINÉ SECTION */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 shadow-lg">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-display font-bold text-base text-amber-500 uppercase tracking-wide flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-amber-500 text-neutral-900 text-xs flex items-center justify-center font-bold">4</span>
            Option Gratiné
          </h3>
          <span className="text-xs text-neutral-400 bg-neutral-800 px-2.5 py-1 rounded">
            +{(selectedSize === 'M' || selectedSize === 'L') ? '1.00' : '2.00'} €
          </span>
        </div>

        <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-3 mb-4 flex items-center justify-between">
          <div className="flex flex-col pr-4">
            <span className="text-xs font-semibold text-neutral-100">Ajouter un dessus Gratiné ?</span>
            <span className="text-[11px] text-neutral-400 mt-1">Grec authentique ou gratin de fromage fondant au four (M&L: +1€ | XL&XXL: +2€)</span>
          </div>
          <button
            onClick={() => setHasGratin(!hasGratin)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              hasGratin 
                ? 'bg-orange-600 text-white' 
                : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
            }`}
          >
            {hasGratin ? 'AJOUTÉ ✓' : 'SÉLECTIONNER'}
          </button>
        </div>

        {hasGratin && (
          <div className="space-y-4 pt-2 border-t border-neutral-800/60 animate-fade-in">
            {/* Choose Cheese */}
            <div>
              <span className="text-xs font-bold text-neutral-300 block mb-2">Choisis ta base fromage :</span>
              <div className="grid grid-cols-4 gap-2">
                {GRATIN_CHEESES.map(cheese => (
                  <button
                    key={cheese}
                    onClick={() => setGratinCheese(cheese as any)}
                    className={`py-2 rounded-lg text-xs font-medium text-center border transition-all ${
                      gratinCheese === cheese
                        ? 'bg-orange-600/20 border-orange-500 text-orange-400'
                        : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:bg-neutral-900'
                    }`}
                  >
                    {cheese}
                  </button>
                ))}
              </div>
            </div>

            {/* Choose Garniture for gratin (+0.50€) */}
            <div>
              <span className="text-xs font-bold text-neutral-300 block mb-2">
                Ajoute une garniture gratinée (+0.50 €) <span className="text-[10px] text-neutral-400 font-normal">(Optionnel)</span> :
              </span>
              <div className="grid grid-cols-2 gap-2">
                {GRATIN_GARNITURES.map(garn => (
                  <button
                    key={garn}
                    onClick={() => setGratinGarniture(gratinGarniture === garn ? null : garn)}
                    className={`p-2 rounded-lg text-xs text-left border transition-all flex items-center justify-between ${
                      gratinGarniture === garn
                        ? 'bg-orange-600/15 border-orange-500 text-orange-400'
                        : 'bg-neutral-950 border-neutral-800 text-neutral-300 hover:bg-neutral-900'
                    }`}
                  >
                    <span>{garn}</span>
                    <span className="text-[10px] text-neutral-400">+0.50€</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 5. EXTRA TOPPINGS (CHOISIS TON PLUS) */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 shadow-lg">
        <h3 className="font-display font-bold text-base text-amber-500 uppercase tracking-wide flex items-center gap-2 mb-3">
          <span className="w-6 h-6 rounded-full bg-amber-500 text-neutral-900 text-xs flex items-center justify-center font-bold">5</span>
          Choisis ton plus (extras)
        </h3>

        {/* Group +0.50€ */}
        <div className="mb-4">
          <span className="text-xs font-bold text-amber-500/90 block mb-2 tracking-wider">SUPPLÉMENTS À +0.50 € :</span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {EXTRA_TOPPINGS.filter(t => t.category === 'plus_0.50').map(topping => {
              const isSelected = selectedExtras.includes(topping.name);
              return (
                <button
                  key={topping.name}
                  onClick={() => handleToggleExtra(topping.name)}
                  className={`p-2.5 rounded-xl border text-xs text-left transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-orange-600/10 border-orange-500/80 text-orange-300 font-medium'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-300 hover:bg-neutral-900'
                  }`}
                >
                  <div className="flex flex-col">
                    <span className="truncate">{topping.name}</span>
                    <span className="text-[10px] text-neutral-400">+0.50€</span>
                  </div>
                  {isSelected && (
                    <Check className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Group +0.90€ */}
        <div>
          <span className="text-xs font-bold text-yellow-500 block mb-2 tracking-wider">SUPPLÉMENTS MAISONS À +0.90 € :</span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {EXTRA_TOPPINGS.filter(t => t.category === 'plus_0.90').map(topping => {
              const isSelected = selectedExtras.includes(topping.name);
              return (
                <button
                  key={topping.name}
                  onClick={() => handleToggleExtra(topping.name)}
                  className={`p-2.5 rounded-xl border text-xs text-left transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-orange-600/10 border-orange-500/80 text-orange-300 font-medium'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-300 hover:bg-neutral-900'
                  }`}
                >
                  <div className="flex flex-col">
                    <span className="truncate">{topping.name}</span>
                    <span className="text-[10px] text-neutral-400">+0.90€</span>
                  </div>
                  {isSelected && (
                    <Check className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* FINAL BUILDER ACTION */}
      <div className="bg-orange-600/10 border border-orange-500/30 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 mt-8">
        <div className="flex flex-col text-center sm:text-left">
          <span className="text-sm font-bold text-orange-400">TON TACOS DE TABLE PERSONNALISÉ</span>
          <span className="text-xs text-neutral-300 mt-1">Prêt pour envoi direct au comptoir cuisine.</span>
        </div>
        
        <button
          onClick={handleAddToCart}
          disabled={selectedMeats.length === 0}
          className={`w-full sm:w-auto px-6 py-3.5 rounded-xl font-display font-bold text-sm tracking-uppercase flex items-center justify-center gap-2 transition-all ${
            selectedMeats.length > 0
              ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-neutral-950 hover:from-orange-600 hover:to-amber-600 active:scale-95 shadow-md shadow-orange-500/15 cursor-pointer'
              : 'bg-neutral-800 text-neutral-500 cursor-not-allowed border border-neutral-700'
          }`}
        >
          {selectedMeats.length > 0 ? (
            <>AJOUTER À LA COMMANDE ({currentTotalPrice.toFixed(2)} €)</>
          ) : (
            <>SÉLECTIONNER UNE VIANDE POUR AJOUTER</>
          )}
        </button>
      </div>

    </div>
  );
}
