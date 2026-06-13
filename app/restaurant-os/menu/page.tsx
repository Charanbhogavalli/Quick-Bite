'use client';

import React, { useState } from 'react';
import { useActiveOrder } from '@/components/ActiveOrderProvider';
import { Plus, Trash2, Edit3, X, Sparkles, Image } from 'lucide-react';

export default function MenuOperations() {
  const { 
    menuItems, restaurants, addMenuItem, editMenuItem, 
    deleteMenuItem, toggleItemAvailability, selectedRestaurantId 
  } = useActiveOrder();
  const [userEmail, setUserEmail] = useState('');

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      setUserEmail(localStorage.getItem('qb_user_email') || '');
    }
  }, []);

  const myRestaurants = restaurants.filter(r => r.ownerId === userEmail);
  const currentRestaurant = myRestaurants.find(r => r.id === selectedRestaurantId) || myRestaurants[0] || { id: 'res-1' };
  const currentRestaurantMenuItems = menuItems[currentRestaurant.id] || [];

  // Form inputs state
  const [dishName, setDishName] = useState('');
  const [dishPrice, setDishPrice] = useState(12);
  const [dishCategory, setDishCategory] = useState('Gourmet Indian');
  const [dishPrep, setDishPrep] = useState(15);
  const [dishDesc, setDishDesc] = useState('');
  const [dishImage, setDishImage] = useState('https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop&q=80');

  // Edit Mode state
  const [editingItemId, setEditingItemId] = useState<string | null>(null);

  // Unsplash Preset Image URLs for quick seeding
  const presets = [
    { label: 'Curry 🍛', url: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&h=300&fit=crop&q=80' },
    { label: 'Tandoori 🍗', url: 'https://images.unsplash.com/photo-1610057099431-d73a1c9d2f2f?w=400&h=300&fit=crop&q=80' },
    { label: 'Biryani 🍚', url: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?w=400&h=300&fit=crop&q=80' },
    { label: 'Naan 🫓', url: 'https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=400&h=300&fit=crop&q=80' },
    { label: 'Dessert 🍨', url: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?w=400&h=300&fit=crop&q=80' },
    { label: 'Kebab 🍢', url: 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400&h=300&fit=crop&q=80' }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dishName) return;

    if (editingItemId) {
      // Edit Mode
      editMenuItem(currentRestaurant.id, {
        id: editingItemId,
        name: dishName.trim(),
        price: dishPrice,
        category: dishCategory,
        prepTimeMinutes: dishPrep,
        description: dishDesc.trim(),
        image: dishImage,
        isAvailable: true,
        isRecommended: false
      });
      setEditingItemId(null);
    } else {
      // Add Mode
      addMenuItem(currentRestaurant.id, {
        name: dishName.trim(),
        price: dishPrice,
        category: dishCategory,
        prepTimeMinutes: dishPrep,
        description: dishDesc.trim(),
        image: dishImage,
        isAvailable: true,
        isRecommended: false
      });
    }

    // Reset fields
    setDishName('');
    setDishPrice(12);
    setDishPrep(15);
    setDishDesc('');
    setDishImage('https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop&q=80');
  };

  const handleEditClick = (item: any) => {
    setEditingItemId(item.id);
    setDishName(item.name);
    setDishPrice(item.price);
    setDishCategory(item.category);
    setDishPrep(item.prepTimeMinutes);
    setDishDesc(item.description || '');
    setDishImage(item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop&q=80');
  };

  const handleCancelEdit = () => {
    setEditingItemId(null);
    setDishName('');
    setDishPrice(12);
    setDishPrep(15);
    setDishDesc('');
    setDishImage('https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop&q=80');
  };

  return (
    <div className="space-y-6 bg-[#F4F5F3] min-h-screen">
      {/* Page Header */}
      <div>
        <h2 className="font-sans text-2xl font-black text-text-primary tracking-tight">Menu Management</h2>
        <p className="text-xs text-text-secondary">Audit recipes, toggle availability, edit prices, or register new menu items instantly in Firestore.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left panel: List items */}
        <div className="lg:col-span-2 rounded-3xl border border-border-color bg-white p-5 shadow-sm space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary border-b border-border-color pb-2">
            Registered Menu ({currentRestaurantMenuItems.length})
          </h3>
          
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {currentRestaurantMenuItems.map(item => (
              <div key={item.id} className="flex justify-between items-center border-b border-border-color pb-3 last:border-0 last:pb-0">
                <div className="flex items-center gap-3">
                  {item.image && (
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="h-10 w-10 rounded-lg object-cover border border-border-color bg-neutral-100" 
                    />
                  )}
                  <div>
                    <h4 className="text-xs font-bold text-text-primary">{item.name}</h4>
                    <span className="text-[10px] text-text-secondary font-medium block mt-0.5">
                      {item.category} • ${item.price} • {item.prepTimeMinutes}m cook
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleItemAvailability(currentRestaurant.id, item.id)}
                    className={`rounded-lg px-2.5 py-1 text-[9px] font-bold border transition-all cursor-pointer ${
                      item.isAvailable
                        ? 'bg-[#34C759]/10 border-[#34C759]/25 text-[#1F4D2E]'
                        : 'bg-error/10 border-error/20 text-error'
                    }`}
                  >
                    {item.isAvailable ? 'Enabled' : 'Paused'}
                  </button>
                  <button
                    onClick={() => handleEditClick(item)}
                    className="text-text-secondary hover:text-secondary-brand transition-all p-1.5 cursor-pointer rounded-lg hover:bg-[#F4F5F3]"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => deleteMenuItem(currentRestaurant.id, item.id)}
                    className="text-text-secondary hover:text-error transition-all p-1.5 cursor-pointer rounded-lg hover:bg-error/5"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
            
            {currentRestaurantMenuItems.length === 0 && (
              <div className="py-12 text-center text-xs text-text-secondary border border-dashed border-border-color rounded-2xl">
                No items in menu database yet.
              </div>
            )}
          </div>
        </div>

        {/* Right Panel: Add/Edit Form */}
        <div className="rounded-3xl border border-border-color bg-white p-5 shadow-sm space-y-4 h-fit">
          <div className="flex justify-between items-center border-b border-border-color pb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
              {editingItemId ? 'Edit Dish Recipe' : 'Create Menu Item'}
            </h3>
            {editingItemId && (
              <button 
                onClick={handleCancelEdit}
                className="text-[9px] font-bold text-error flex items-center gap-0.5 hover:underline cursor-pointer"
              >
                <X className="h-3 w-3" /> Cancel
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-[9px] font-bold text-text-secondary uppercase mb-1 block">Dish Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Butter Garlic Naan"
                value={dishName}
                onChange={e => setDishName(e.target.value)}
                className="w-full rounded-xl border border-border-color bg-white p-2.5 text-xs font-semibold text-text-primary outline-none focus:border-secondary-brand shadow-sm"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[9px] font-bold text-text-secondary uppercase mb-1 block">Category</label>
                <select
                  value={dishCategory}
                  onChange={e => setDishCategory(e.target.value)}
                  className="w-full rounded-xl border border-border-color bg-white p-2.5 text-xs font-semibold text-text-primary outline-none focus:border-secondary-brand shadow-sm"
                >
                  <option>Gourmet Indian</option>
                  <option>Modern Fusion</option>
                  <option>Tandoori</option>
                  <option>Mughlai</option>
                  <option>Starters</option>
                  <option>Desserts</option>
                  <option>Beverages</option>
                </select>
              </div>
              <div>
                <label className="text-[9px] font-bold text-text-secondary uppercase mb-1 block">Price ($)</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={dishPrice}
                  onChange={e => setDishPrice(parseInt(e.target.value))}
                  className="w-full rounded-xl border border-border-color bg-white p-2.5 text-xs font-semibold text-text-primary outline-none focus:border-secondary-brand shadow-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-[9px] font-bold text-text-secondary uppercase mb-1 block">Cooking Prep (minutes)</label>
              <input
                type="number"
                min="2"
                required
                value={dishPrep}
                onChange={e => setDishPrep(parseInt(e.target.value))}
                className="w-full rounded-xl border border-border-color bg-white p-2.5 text-xs font-semibold text-text-primary outline-none focus:border-secondary-brand shadow-sm"
              />
            </div>

            <div>
              <label className="text-[9px] font-bold text-text-secondary uppercase mb-1 block">Description</label>
              <textarea
                required
                placeholder="Brief gourmet recipe overview..."
                value={dishDesc}
                onChange={e => setDishDesc(e.target.value)}
                className="w-full rounded-xl border border-border-color bg-white p-2.5 text-xs font-semibold text-text-primary outline-none focus:border-secondary-brand shadow-sm h-14 resize-none"
              />
            </div>

            {/* Pasteable Image URL */}
            <div className="space-y-2">
              <label className="text-[9px] font-bold text-text-secondary uppercase block leading-none">Dish Image URL</label>
              <input
                type="text"
                placeholder="Paste image link here..."
                value={dishImage}
                onChange={e => setDishImage(e.target.value)}
                className="w-full rounded-xl border border-border-color bg-white p-2.5 text-[10px] font-mono text-text-primary outline-none focus:border-secondary-brand shadow-sm"
              />

              {/* Presets Grid */}
              <div className="space-y-1">
                <span className="text-[8px] text-text-secondary font-bold uppercase tracking-wider block">Gourmet Unsplash presets:</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {presets.map(p => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setDishImage(p.url)}
                      className="rounded bg-[#F4F5F3] border border-border-color py-1 text-[8.5px] font-bold text-text-secondary hover:bg-secondary-brand/10 hover:text-secondary-brand transition-all cursor-pointer"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-secondary-brand py-3.5 text-xs font-bold text-white shadow-sm hover:bg-green-950 flex items-center justify-center gap-1.5 transition-all cursor-pointer mt-2"
            >
              {editingItemId ? (
                <>
                  <Sparkles className="h-4.5 w-4.5 text-[#34C759]" /> Save Recipe Changes
                </>
              ) : (
                <>
                  <Plus className="h-4.5 w-4.5" /> Add Dish to Menu
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
