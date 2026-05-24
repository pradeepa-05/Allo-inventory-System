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
          id: id,
        },
        include: {
          inventory: true,
        },
      });

      // Reservation not found
      if (!reservation) {
        return {
          error: "Reservation not found",
          status: 404,
        };
      }

      // Reservation expired
      if (reservation.expiresAt < new Date()) {

        // Release reserved stock automatically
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
        await tx.reservation.update({
          where: {
            id: id,
          },
          data: {
            status: "RELEASED",
          },
        });

        return {
          error: "Reservation expired",
          status: 410,
        };
      }

      // Already confirmed
      if (reservation.status === "CONFIRMED") {
        return {
          error: "Already confirmed",
          status: 400,
        };
      }

      // Reduce stock permanently
      await tx.inventory.update({
        where: {
          id: reservation.inventoryId,
        },
        data: {
          totalStock: {
            decrement: reservation.quantity,
          },
          reservedStock: {
            decrement: reservation.quantity,
          },
        },
      });

      // Update reservation status
      const updatedReservation = await tx.reservation.update({
        where: {
          id: id,
        },
        data: {
          status: "CONFIRMED",
        },
      });

      return {
        reservation: updatedReservation,
        status: 200,
      };
    });

    // Handle errors
    if ("error" in result) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      );
    }

    // Success
    return NextResponse.json(
      result.reservation,
      { status: 200 }
    );

  } catch (error) {

    console.error(error);

    return NextResponse.json(
      { error: "Confirmation failed" },
      { status: 500 }
    );
  }
}