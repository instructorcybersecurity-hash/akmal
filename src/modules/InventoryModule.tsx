import React, { useState, useRef } from "react";
import { 
  Layers, 
  Search, 
  Plus, 
  AlertTriangle, 
  QrCode, 
  Barcode, 
  Edit, 
  Trash2, 
  Boxes, 
  X,
  Truck,
  HeartCrack,
  Upload,
  Image as ImageIcon
} from "lucide-react";
import { InventoryItem } from "../types";
import { formatPKR, formatRs } from "../utils/format";
import { processImageUpload } from "../utils/fileUpload";

interface InventoryModuleProps {
  inventory: InventoryItem[];
  onAddItem: (item: any) => void;
  onUpdateItem: (id: string, updated: any) => void;
  onDeleteItem: (id: string) => void;
}

export default function InventoryModule({
  inventory,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
}: InventoryModuleProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Modals / Forms
  const [showItemModal, setShowItemModal] = useState(false);
  const [scannedItem, setScannedItem] = useState<InventoryItem | null>(null);

  // New Item Form state (in PKR values)
  const [itemForm, setItemForm] = useState({
    id: "",
    name: "",
    category: "Furniture",
    stockQuantity: 100,
    imageUrl: "",
    purchasePrice: 4500,
    rentalPrice: 1500,
    supplier: ""
  });

  const categories = ["All", "Furniture", "AV Equipment", "Lighting", "Catering", "Decor"];

  const filteredInventory = inventory.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (item.supplier || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleItemSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemForm.name || !itemForm.supplier) {
      alert("Please fill in Name and Supplier details.");
      return;
    }
    if (itemForm.id) {
      onUpdateItem(itemForm.id, itemForm);
    } else {
      onAddItem(itemForm);
    }
    setShowItemModal(false);
    setItemForm({ id: "", name: "", category: "Furniture", stockQuantity: 100, imageUrl: "", purchasePrice: 4500, rentalPrice: 1500, supplier: "" });
  };

  const handleLogDamage = (id: string, currentDamaged: number, currentAvailable: number) => {
    const amount = parseInt(prompt("How many items are damaged? (Decreases available pool)") || "0");
    if (amount <= 0) return;
    if (amount > currentAvailable) {
      alert("Cannot report more damaged stock than available.");
      return;
    }
    onUpdateItem(id, {
      damagedQuantity: currentDamaged + amount,
      availableQuantity: currentAvailable - amount
    });
  };

  return (
    <div className="space-y-6 text-[#2D1F13]">
      {/* Aggregate overview metrics */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-[#2D1F13] tracking-tight flex items-center gap-2">
            <Layers className="w-6 h-6 text-[#DF9B28]" />
            Warehouse Hardware Stock
          </h2>
          <p className="text-xs text-gray-500">Track total inventory, available stock (Total - Reserved), and reserved stock locks for confirmed events.</p>
        </div>

        {/* Aggregate overview metrics: Total, Available, Reserved */}
        <div className="flex gap-3 font-mono text-xs flex-wrap">
          <div className="bg-white border border-[#EFEBE4] px-4 py-2 rounded-xl shadow-2xs">
            <span className="text-gray-500 font-semibold block text-[10px] uppercase">Total Stock</span>
            <strong className="text-base text-[#2D1F13] font-extrabold">{inventory.reduce((acc, i) => acc + i.stockQuantity, 0)}</strong>
          </div>
          <div className="bg-white border border-emerald-200 bg-emerald-50/50 px-4 py-2 rounded-xl shadow-2xs">
            <span className="text-emerald-800 font-semibold block text-[10px] uppercase">Available Stock</span>
            <strong className="text-base text-emerald-800 font-extrabold">
              {inventory.reduce((acc, i) => acc + (i.availableQuantity ?? (i.stockQuantity - (i.reservedQuantity || 0))), 0)}
            </strong>
          </div>
          <div className="bg-white border border-amber-200 bg-amber-50/50 px-4 py-2 rounded-xl shadow-2xs">
            <span className="text-amber-900 font-semibold block text-[10px] uppercase">Reserved Stock</span>
            <strong className="text-base text-amber-900 font-extrabold">{inventory.reduce((acc, i) => acc + (i.reservedQuantity || 0), 0)}</strong>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
        <div className="flex gap-2 overflow-x-auto pr-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                selectedCategory === cat
                  ? "bg-[#211308] text-white shadow-sm"
                  : "bg-white text-gray-500 border border-[#EFEBE4] hover:text-[#2D1F13]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-3.5 h-3.5" />
          <input
            type="text"
            placeholder="Search item name, supplier..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 rounded-xl bg-white border border-[#EFEBE4] text-xs text-[#2D1F13] focus:outline-none focus:border-[#DF9B28]/40 shadow-sm"
          />
        </div>

        <button
          onClick={() => {
            setItemForm({ id: "", name: "", category: "Furniture", stockQuantity: 100, imageUrl: "", purchasePrice: 4500, rentalPrice: 1500, supplier: "" });
            setShowItemModal(true);
          }}
          className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#211308] hover:bg-[#2D1F13] text-xs font-semibold text-white transition-all shadow-md cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#DF9B28]" />
          Add Physical Item
        </button>
      </div>

      {/* Inventory Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredInventory.map((item) => {
          const isLow = item.availableQuantity < item.stockQuantity * 0.25;
          return (
            <div 
              key={item.id} 
              className={`p-5 rounded-2xl bg-white border shadow-sm relative group ${
                isLow ? "border-rose-200" : "border-[#EFEBE4] hover:border-[#DF9B28]"
              } transition-all duration-300`}
            >
              {/* Item Action Header */}
              <div className="flex justify-between items-start gap-4">
                <div className="w-24 h-24 rounded-xl overflow-hidden border-2 border-[#DF9B28]/40 bg-[#FAF8F5] flex-shrink-0 flex items-center justify-center text-gray-400 shadow-xs">
                  {item.imageUrl ? (
                    <img 
                      src={item.imageUrl} 
                      alt={item.name} 
                      onError={(e) => {
                        e.currentTarget.src = "https://images.unsplash.com/photo-1519741497674-611481863552?w=300";
                      }}
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer" 
                    />
                  ) : (
                    <Boxes className="w-8 h-8 text-[#DF9B28]/60" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <span className="text-[9px] font-mono text-[#DF9B28] font-bold block mb-0.5 uppercase">{item.category}</span>
                  <h4 className="text-sm font-bold text-[#2D1F13] truncate leading-snug">{item.name}</h4>
                  <span className="text-[10px] text-gray-500 flex items-center gap-1 mt-0.5">
                    <Truck className="w-3.5 h-3.5 text-[#DF9B28]" />
                    Supplier: {item.supplier || "Wholesale Pakistan"}
                  </span>
                </div>

                {/* Edit controls */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => {
                      setItemForm(item as any);
                      setShowItemModal(true);
                    }}
                    className="p-1 hover:text-[#DF9B28] text-gray-400 cursor-pointer"
                    title="Edit Item"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (confirm(`Are you sure you want to delete inventory item "${item.name}"?`)) {
                        onDeleteItem(item.id);
                      }
                    }}
                    className="p-1 hover:text-rose-600 text-gray-400 cursor-pointer"
                    title="Remove Item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Counts details bar */}
              <div className="grid grid-cols-4 gap-2 mt-4 bg-[#FAF8F5] p-2.5 rounded-xl border border-[#EFEBE4] font-mono text-center">
                <div>
                  <span className="text-[8px] text-gray-500 block uppercase font-bold">Stock</span>
                  <strong className="text-xs text-[#2D1F13]">{item.stockQuantity}</strong>
                </div>
                <div>
                  <span className="text-[8px] text-[#DF9B28] block uppercase font-bold">Avail</span>
                  <strong className="text-xs text-[#DF9B28]">{item.availableQuantity}</strong>
                </div>
                <div>
                  <span className="text-[8px] text-amber-700 block uppercase font-bold">Resv</span>
                  <strong className="text-xs text-amber-700">{item.reservedQuantity}</strong>
                </div>
                <div>
                  <span className="text-[8px] text-rose-600 block uppercase font-bold">Dmgd</span>
                  <strong className="text-xs text-rose-600">{item.damagedQuantity}</strong>
                </div>
              </div>

              {/* Price rates bar */}
              <div className="mt-4 flex justify-between items-center text-xs text-gray-500 border-t border-[#EFEBE4] pt-3 font-mono font-semibold">
                <span>Cost: <strong className="text-[#2D1F13]">{formatRs(item.purchasePrice)}</strong></span>
                <span>Rent: <strong className="text-amber-700">{formatRs(item.rentalPrice)}/day</strong></span>
              </div>

              {/* Alert Ribbon for Low inventory */}
              {isLow && (
                <div className="mt-3 flex items-center gap-1.5 text-[10px] text-rose-700 bg-rose-50 p-2 rounded-lg border border-rose-200">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />
                  <span>Stock Alert: Available count is critical!</span>
                </div>
              )}

              {/* Interactive QR scanning simulation */}
              <div className="mt-3 pt-3 border-t border-[#EFEBE4] flex justify-between items-center text-[10px]">
                <button
                  onClick={() => setScannedItem(item)}
                  className="flex items-center gap-1 text-[#DF9B28] hover:text-amber-800 font-mono font-bold cursor-pointer"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  Simulate QR Tag
                </button>

                <button
                  onClick={() => handleLogDamage(item.id, item.damagedQuantity, item.availableQuantity)}
                  className="flex items-center gap-1 text-rose-600 hover:text-rose-800 font-bold cursor-pointer"
                >
                  <HeartCrack className="w-3.5 h-3.5 text-rose-500" />
                  Log Damage
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* QR/BARCODE SIMULATOR MODAL */}
      {scannedItem && (
        <div className="fixed inset-0 bg-[#211308]/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 border border-[#EFEBE4] text-center relative shadow-2xl text-[#2D1F13]">
            <button
              onClick={() => setScannedItem(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <span className="text-[10px] font-mono text-[#DF9B28] uppercase tracking-widest block mb-1">Asset Tagging System</span>
            <h4 className="text-base font-bold text-[#2D1F13]">{scannedItem.name}</h4>
            <p className="text-xs text-gray-500 mt-0.5 font-mono">Asset Code: {scannedItem.id}</p>

            {/* Simulated QR block */}
            <div className="my-6 bg-white p-4 rounded-xl inline-block border border-[#EFEBE4] shadow-sm">
              <div className="w-36 h-36 flex flex-wrap bg-white relative">
                <div className="absolute top-0 left-0 w-10 h-10 border-4 border-black bg-white flex items-center justify-center">
                  <div className="w-4 h-4 bg-black" />
                </div>
                <div className="absolute top-0 right-0 w-10 h-10 border-4 border-black bg-white flex items-center justify-center">
                  <div className="w-4 h-4 bg-black" />
                </div>
                <div className="absolute bottom-0 left-0 w-10 h-10 border-4 border-black bg-white flex items-center justify-center">
                  <div className="w-4 h-4 bg-black" />
                </div>
                <div className="absolute inset-4 flex flex-wrap p-2 gap-1 justify-center items-center opacity-75">
                  <div className="w-2 h-2 bg-black" />
                  <div className="w-2 h-2 bg-gray-400" />
                  <div className="w-2 h-2 bg-black" />
                  <div className="w-2 h-2 bg-black" />
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs text-left text-gray-600 bg-[#FAF8F5] p-3 rounded-xl border border-[#EFEBE4]">
              <div className="flex justify-between font-mono">
                <span className="text-gray-400">Inventory ID:</span>
                <span>{scannedItem.id}</span>
              </div>
              <div className="flex justify-between font-mono">
                <span className="text-gray-400">Warehouse Shelf:</span>
                <span>Shelf C-2 / Lahore Depot</span>
              </div>
              <div className="flex justify-between font-mono">
                <span className="text-gray-400">Rental Value:</span>
                <span className="text-amber-700 font-bold">{formatRs(scannedItem.rentalPrice)}/day</span>
              </div>
            </div>

            <button
              onClick={() => setScannedItem(null)}
              className="mt-6 w-full py-2.5 bg-[#211308] hover:bg-[#2D1F13] text-xs font-semibold text-white rounded-xl transition-colors cursor-pointer"
            >
              Close Tag Scan
            </button>
          </div>
        </div>
      )}

      {/* ADD/EDIT ITEM MODAL */}
      {showItemModal && (
        <div className="fixed inset-0 bg-[#211308]/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 border border-[#EFEBE4] relative shadow-2xl text-[#2D1F13]">
            <h3 className="text-lg font-display font-bold text-[#2D1F13] mb-4 border-b border-[#EFEBE4] pb-2">
              {itemForm.id ? "Modify Inventory Specifications" : "Provision New Rental Resource"}
            </h3>

            <form onSubmit={handleItemSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Item Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Traditional Dholak"
                    value={itemForm.name}
                    onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none focus:border-[#DF9B28]/40"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Operational Category</label>
                  <select
                    value={itemForm.category}
                    onChange={(e) => setItemForm({ ...itemForm, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                  >
                    <option value="Furniture">Furniture</option>
                    <option value="AV Equipment">AV Equipment</option>
                    <option value="Lighting">Lighting</option>
                    <option value="Catering">Catering</option>
                    <option value="Decor">Decor</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Purchase Price (PKR)</label>
                  <input
                    type="number"
                    required
                    value={itemForm.purchasePrice}
                    onChange={(e) => setItemForm({ ...itemForm, purchasePrice: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Daily Rental Price (PKR)</label>
                  <input
                    type="number"
                    required
                    value={itemForm.rentalPrice}
                    onChange={(e) => setItemForm({ ...itemForm, rentalPrice: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Total Stock Quantity</label>
                  <input
                    type="number"
                    required
                    value={itemForm.stockQuantity}
                    onChange={(e) => setItemForm({ ...itemForm, stockQuantity: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Wholesale Supplier *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Lahore Marquee Traders"
                    value={itemForm.supplier}
                    onChange={(e) => setItemForm({ ...itemForm, supplier: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#EFEBE4] text-xs text-[#2D1F13] font-semibold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Specification Image Media (File Upload)</label>
                <div className="flex items-center gap-3 p-3 rounded-xl border border-dashed border-[#EFEBE4] bg-[#FAF8F5]">
                  {itemForm.imageUrl ? (
                    <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-[#EFEBE4] group flex-shrink-0">
                      <img src={itemForm.imageUrl} alt="Spec Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setItemForm({ ...itemForm, imageUrl: "" })}
                        className="absolute top-1 right-1 bg-rose-600 text-white rounded-full p-0.5 opacity-90 hover:opacity-100 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-lg border border-dashed border-gray-300 bg-white flex flex-col items-center justify-center text-gray-400 flex-shrink-0">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                  )}
                  <div className="flex-1 space-y-1">
                    <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#211308] hover:bg-[#3E230D] text-white text-xs font-bold cursor-pointer transition-colors shadow-xs">
                      <Upload className="w-3.5 h-3.5 text-[#DF9B28]" />
                      <span>{itemForm.imageUrl ? "Change Image File" : "Select Image File"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            try {
                              const res = await processImageUpload(file);
                              setItemForm({ ...itemForm, imageUrl: res.dataUrl });
                            } catch (err: any) {
                              alert(err.message || "Failed to process image file.");
                            }
                          }
                        }}
                      />
                    </label>
                    <p className="text-[10px] text-gray-400">PNG, JPG, WebP up to 100MB</p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowItemModal(false)}
                  className="px-4 py-2 text-xs text-gray-500 hover:text-[#2D1F13] font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#211308] rounded-xl hover:bg-[#2D1F13] transition-colors"
                >
                  Save Spec Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
