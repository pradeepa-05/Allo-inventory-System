import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const expiredReservations =
      await prisma.reservation.findMany({
        where: {
          status: "PENDING",
          expiresAt: {
            lt: new Date(),
          },
        },
        include: {
          inventory: true,
        },
      });

    for (const reservation of expiredReservations) {
      await prisma.$transaction(async (tx) => {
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

        await tx.reservation.update({
          where: {
            id: reservation.id,
          },
          data: {
            status: "RELEASED",
          },
        });
      });
    }

    return NextResponse.json({
      success: true,
      cleaned: expiredReservations.length,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Cleanup failed" },
      { status: 500 }
    );
  }
}