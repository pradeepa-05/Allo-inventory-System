import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {

  try {

    const { id } = await params;

    const result = await prisma.$transaction(async (tx) => {

      // Find reservation
      const reservation = await tx.reservation.findUnique({
        where: {
          id,
        },
        include: {
          inventory: true,
        },
      });

      if (!reservation) {
        throw new Error("Reservation not found");
      }

      // Restore reserved stock
      await tx.inventory.update({
        where: {
          id: reservation.inventoryId,
        },
        data: {
          reservedStock: {
            decrement: reservation.quantity,
          },
        },
      });

      // Update reservation status
      const updatedReservation = await tx.reservation.update({
        where: {
          id,
        },
        data: {
          status: "RELEASED",
        },
      });

      return updatedReservation;
    });

    return NextResponse.json(result);

  } catch (error) {

    console.error(error);

    return NextResponse.json(
      { error: "Release failed" },
      { status: 500 }
    );
  }
}