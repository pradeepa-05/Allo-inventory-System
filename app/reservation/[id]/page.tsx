"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function ReservationPage() {
  const params = useParams();
  const router = useRouter();

  const id = params.id;

  const [reservation, setReservation] = useState<any>(null);
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    fetchReservation();
  }, []);

  useEffect(() => {
    if (!reservation) return;

    const interval = setInterval(() => {
      const now = new Date().getTime();

      const expiry = new Date(
        reservation.expiresAt
      ).getTime();

      const distance = expiry - now;

      if (distance <= 0) {
        setTimeLeft("Expired");
        clearInterval(interval);
        return;
      }

      const minutes = Math.floor(
        (distance % (1000 * 60 * 60)) / (1000 * 60)
      );

      const seconds = Math.floor(
        (distance % (1000 * 60)) / 1000
      );

      setTimeLeft(`${minutes}m ${seconds}s`);
    }, 1000);

    return () => clearInterval(interval);
  }, [reservation]);

  async function fetchReservation() {
    const res = await fetch(
      `/api/reservations/${id}`
    );

    const data = await res.json();

    setReservation(data);
  }

  async function confirmReservation() {
    const res = await fetch(
      `/api/reservations/${id}/confirm`,
      {
        method: "POST",
      }
    );

    const data = await res.json();

    if (!res.ok) {
      alert(data.error);
      return;
    }

    setReservation(data);
    window.location.reload();
  }

  async function releaseReservation() {
    const res = await fetch(
      `/api/reservations/${id}/release`,
      {
        method: "POST",
      }
    );

    const data = await res.json();

    if (!res.ok) {
      alert(data.error);
      return;
    }

    setReservation(data);
    window.location.reload();

    router.push("/");
  }

  if (!reservation) {
    return (
      <div className="p-10 text-xl">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-md p-8">
        <h1 className="text-4xl font-bold mb-6">
          Reservation Details
        </h1>

        <div className="space-y-4">
          <div>
            <p className="text-gray-500">
              Reservation ID
            </p>

            <p className="font-semibold break-all">
              {reservation.id}
            </p>
          </div>

          <div>
            <p className="text-gray-500">
              Quantity
            </p>

            <p className="font-semibold">
              {reservation.quantity}
            </p>
          </div>

          <div>
            <p className="text-gray-500">
              Status
            </p>

            <p
              className={`font-bold ${
                reservation.status === "CONFIRMED"
                  ? "text-green-600"
                  : reservation.status === "RELEASED"
                  ? "text-red-600"
                  : "text-yellow-600"
              }`}
            >
              {reservation.status}
            </p>
          </div>

          <div>
            <p className="text-gray-500">
              Expires In
            </p>

            <p className="font-bold text-xl">
              {timeLeft}
            </p>
          </div>
        </div>

        {reservation.status === "PENDING" && (
          <div className="flex gap-4 mt-8">
            <button
              onClick={confirmReservation}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg"
            >
              Confirm Purchase
            </button>

            <button
              onClick={releaseReservation}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg"
            >
              Cancel Reservation
            </button>
          </div>
        )}
      </div>
    </div>
  );
}