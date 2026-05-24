"use client";

import { useEffect, useState } from "react";

type WarehouseStock = {
  warehouseId: string;
  warehouseName: string;
  availableStock: number;
};

type Product = {
  id: string;
  name: string;
  description: string;
  warehouses: WarehouseStock[];
};

export default function HomePage() {

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {

    async function fetchProducts() {

      try {

        const res = await fetch("/api/products");
        const data = await res.json();

        if (!res.ok) {
          setError(data?.error || "Failed to load products");
          return;
        }

        if (!Array.isArray(data)) {
          setError("Unexpected response format from products API");
          return;
        }

        setProducts(data);

      } catch (error) {

        console.error(error);
        setError("Failed to fetch products");

      } finally {

        setLoading(false);
      }
    }

    fetchProducts();

  }, []);

  async function reserveProduct(
    productId: string,
    warehouseId: string
  ) {

    try {

      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId,
          warehouseId,
          quantity: 1,
        }),
      });

      // 409 Error
      if (res.status === 409) {

        alert("Not enough stock available");
        return;
      }

      // Other errors
      if (!res.ok) {

        alert("Reservation failed");
        return;
      }

      const reservation = await res.json();

      window.location.href =
        `/reservation/${reservation.id}`;

    } catch (error) {

      console.error(error);

      alert("Something went wrong");
    }
  }

  if (loading) {

    return (

      <div className="min-h-screen flex items-center justify-center text-xl font-semibold">
        Loading products...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center text-xl font-semibold text-red-600">
        {error}
      </div>
    );
  }

  return (

    <div className="min-h-screen bg-gray-100 p-10">

      <div className="max-w-6xl mx-auto">

        <h1 className="text-5xl font-bold mb-10">
          Inventory System
        </h1>

        <div className="space-y-8">

          {products.map((product) => (

            <div
              key={product.id}
              className="bg-white rounded-xl shadow-md p-6 border"
            >

              <h2 className="text-3xl font-bold mb-2">
                {product.name}
              </h2>

              <p className="text-gray-600 mb-5">
                {product.description}
              </p>

              <div className="space-y-4">

                {product.warehouses.map((warehouse) => (

                  <div
                    key={warehouse.warehouseId}
                    className="flex items-center justify-between border rounded-lg p-4"
                  >

                    <div>

                      <p className="text-lg font-semibold">
                        {warehouse.warehouseName}
                      </p>

                      <p className="text-gray-600">
                        Available Stock:{" "}
                        <span className="font-bold">
                          {warehouse.availableStock}
                        </span>
                      </p>

                    </div>

                    <button
                      onClick={() =>
                        reserveProduct(
                          product.id,
                          warehouse.warehouseId
                        )
                      }
                      disabled={warehouse.availableStock <= 0}
                      className={`px-5 py-3 rounded-lg text-white font-semibold transition
                        ${
                          warehouse.availableStock <= 0
                            ? "bg-gray-400 cursor-not-allowed"
                            : "bg-black hover:bg-gray-800"
                        }`}
                    >

                      {warehouse.availableStock <= 0
                        ? "Out of Stock"
                        : "Reserve"}

                    </button>

                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}