"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Plus, ChefHat } from "lucide-react";
import { IconPicker, ProductIcon } from "@/components/ui/IconPicker";
import { formatPaise, rupeesToPaise } from "@/lib/format";

interface Product {
  id: string;
  name: string;
  productType: "RAW_MATERIAL" | "SELLABLE" | "BOTH";
  icon: string;
  unit: string;
  sellingPricePaise: number;
  purchasePricePaise: number;
  expectedStock: number;
  active: boolean;
  recipe?: {
    versions: Array<{
      version: number;
      ingredients: Array<{
        ingredientProduct: { id: string; name: string; unit: string };
        quantity: string;
        unit: string;
      }>;
    }>;
  } | null;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [name, setName] = useState("");
  const [productType, setProductType] = useState<"RAW_MATERIAL" | "SELLABLE" | "BOTH">("SELLABLE");
  const [icon, setIcon] = useState("Coffee");
  const [unit, setUnit] = useState("pcs");
  const [sellingPrice, setSellingPrice] = useState("15");
  const [purchasePrice, setPurchasePrice] = useState("0");
  const [recipeTargetId, setRecipeTargetId] = useState<string | null>(null);
  const [ingProductId, setIngProductId] = useState("");
  const [ingQty, setIngQty] = useState("100");
  const [ingUnit, setIngUnit] = useState("ml");
  const [recipeIngredients, setRecipeIngredients] = useState<
    Array<{ ingredientProductId: string; name: string; quantity: number; unit: string }>
  >([]);
  const [msg, setMsg] = useState("");

  const loadProducts = useCallback(async () => {
    const res = await fetch("/api/products?includeInactive=true");
    if (res.ok) {
      const json = await res.json();
      setProducts(json.products ?? []);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        productType,
        icon,
        unit,
        sellingPricePaise: rupeesToPaise(sellingPrice || 0),
        purchasePricePaise: rupeesToPaise(purchasePrice || 0),
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setMsg(json.error || "Failed to create product");
      return;
    }
    setName("");
    setMsg("Product created.");
    await loadProducts();
  };

  const toggleActive = async (p: Product) => {
    await fetch(`/api/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !p.active }),
    });
    await loadProducts();
  };

  const addRecipeIngredient = () => {
    const prod = products.find((p) => p.id === ingProductId);
    if (!prod || !Number(ingQty)) return;
    setRecipeIngredients((prev) => [
      ...prev,
      {
        ingredientProductId: prod.id,
        name: prod.name,
        quantity: Number(ingQty),
        unit: ingUnit,
      },
    ]);
  };

  const saveRecipe = async () => {
    if (!recipeTargetId || recipeIngredients.length === 0) return;
    const res = await fetch(`/api/products/${recipeTargetId}/recipe`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ingredients: recipeIngredients.map((i) => ({
          ingredientProductId: i.ingredientProductId,
          quantity: i.quantity,
          unit: i.unit,
        })),
      }),
    });
    if (res.ok) {
      setRecipeTargetId(null);
      setRecipeIngredients([]);
      setMsg("Recipe saved as new version.");
      await loadProducts();
    }
  };

  const rawMaterials = products.filter((p) => p.productType !== "SELLABLE");

  return (
    <div className="space-y-6">
      <div>
        <h1 data-tour-target="products-catalog" className="text-xl font-bold">Products & Recipes</h1>
        <p className="text-xs text-[#6B5B5F]">
          Configure raw materials, sellable items, icons, prices, and versioned BOM recipes.
        </p>
      </div>

      {msg && (
        <div className="p-3 rounded-lg bg-[#F8F5F5] border border-[#E6DFE1] text-sm text-[#4B101D]">
          {msg}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="p-4 rounded-xl border border-[#E6DFE1] bg-[#F8F5F5] space-y-4"
      >
        <h2 className="font-semibold text-sm flex items-center gap-1.5">
          <Plus className="w-4 h-4 text-[#4B101D]" /> Add Product
        </h2>
        <div className="grid sm:grid-cols-5 gap-3">
          <input
            type="text"
            required
            placeholder="Name (e.g. Cutting Chai)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="sm:col-span-2 px-3 py-2 rounded-lg border border-[#E6DFE1] bg-white text-sm"
          />
          <select
            value={productType}
            onChange={(e) => setProductType(e.target.value as "RAW_MATERIAL" | "SELLABLE" | "BOTH")}
            className="px-3 py-2 rounded-lg border border-[#E6DFE1] bg-white text-sm"
          >
            <option value="SELLABLE">Sellable</option>
            <option value="RAW_MATERIAL">Raw Material</option>
            <option value="BOTH">Both</option>
          </select>
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="px-3 py-2 rounded-lg border border-[#E6DFE1] bg-white text-sm"
          >
            <option value="pcs">pcs</option>
            <option value="ml">ml</option>
            <option value="l">l</option>
            <option value="g">g</option>
            <option value="kg">kg</option>
          </select>
          <input
            type="number"
            step="0.01"
            placeholder="Sell ₹"
            value={sellingPrice}
            onChange={(e) => setSellingPrice(e.target.value)}
            className="px-3 py-2 rounded-lg border border-[#E6DFE1] bg-white text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium mb-1">Select Product Icon</label>
          <IconPicker value={icon} onChange={setIcon} />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-[#6B5B5F]">
            <span>Purchase Price (₹):</span>
            <input
              type="number"
              step="0.01"
              value={purchasePrice}
              onChange={(e) => setPurchasePrice(e.target.value)}
              className="w-24 px-2 py-1 rounded border border-[#E6DFE1] bg-white text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#4B101D] text-white text-sm font-semibold hover:bg-[#3B0C16]"
          >
            Save Product
          </button>
        </div>
      </form>

      {recipeTargetId && (
        <div className="p-4 rounded-xl border-2 border-[#4B101D] bg-white space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm flex items-center gap-1.5 text-[#4B101D]">
              <ChefHat className="w-4 h-4" /> Configure Recipe Ingredients
            </h3>
            <button
              type="button"
              onClick={() => setRecipeTargetId(null)}
              className="text-xs text-[#6B5B5F]"
            >
              Close
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={ingProductId}
              onChange={(e) => setIngProductId(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#E6DFE1] text-sm"
            >
              <option value="">-- Raw Material --</option>
              {rawMaterials.map((rm) => (
                <option key={rm.id} value={rm.id}>
                  {rm.name} (base: {rm.unit})
                </option>
              ))}
            </select>
            <input
              type="number"
              step="0.01"
              value={ingQty}
              onChange={(e) => setIngQty(e.target.value)}
              className="w-24 px-3 py-2 rounded-lg border border-[#E6DFE1] text-sm"
            />
            <select
              value={ingUnit}
              onChange={(e) => setIngUnit(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#E6DFE1] text-sm"
            >
              <option value="ml">ml</option>
              <option value="l">l</option>
              <option value="g">g</option>
              <option value="kg">kg</option>
              <option value="pcs">pcs</option>
            </select>
            <button
              type="button"
              onClick={addRecipeIngredient}
              className="px-3 py-2 rounded-lg bg-[#F8F5F5] border border-[#E6DFE1] text-sm font-medium"
            >
              Add Ingredient
            </button>
          </div>
          {recipeIngredients.length > 0 && (
            <div className="space-y-1 text-xs">
              {recipeIngredients.map((i, idx) => (
                <div key={idx}>
                  • {i.name}: {i.quantity} {i.unit}
                </div>
              ))}
              <button
                type="button"
                onClick={saveRecipe}
                className="mt-2 px-4 py-2 rounded-lg bg-[#4B101D] text-white font-semibold"
              >
                Publish Recipe Version
              </button>
            </div>
          )}
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {products.map((p) => (
          <div
            key={p.id}
            className={`p-4 rounded-xl border border-[#E6DFE1] space-y-2 ${
              p.active ? "bg-white" : "bg-[#F8F5F5] opacity-60"
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#F8F5F5] text-[#4B101D] flex items-center justify-center">
                  <ProductIcon name={p.icon} className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-semibold text-sm">{p.name}</div>
                  <div className="text-[11px] text-[#6B5B5F]">
                    {p.productType} • Stock: {p.expectedStock} {p.unit}
                  </div>
                </div>
              </div>
              <div className="font-bold text-sm text-[#4B101D]">
                {formatPaise(p.sellingPricePaise)}
              </div>
            </div>

            {p.recipe?.versions?.[0] && (
              <div className="text-[11px] text-[#6B5B5F] bg-[#F8F5F5] p-2 rounded">
                Recipe v{p.recipe.versions[0].version}:{" "}
                {p.recipe.versions[0].ingredients
                  .map((i) => `${i.quantity}${i.unit} ${i.ingredientProduct.name}`)
                  .join(", ")}
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              {p.productType !== "RAW_MATERIAL" && (
                <button
                  type="button"
                  onClick={() => {
                    setRecipeTargetId(p.id);
                    setRecipeIngredients([]);
                  }}
                  className="text-xs font-medium text-[#4B101D] hover:underline"
                >
                  Configure Recipe
                </button>
              )}
              <button
                type="button"
                onClick={() => toggleActive(p)}
                className="text-xs text-[#6B5B5F] hover:text-[#211A1C] ml-auto"
              >
                {p.active ? "Deactivate" : "Activate"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
