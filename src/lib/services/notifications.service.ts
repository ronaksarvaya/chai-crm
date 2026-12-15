import type { Prisma, PrismaClient } from "@prisma/client";

type DbClient = PrismaClient | Prisma.TransactionClient;

export interface NotificationChannelAdapter {
  name: string;
  send(params: { vendorId: string; recipientPhone?: string; title: string; message: string }): Promise<void>;
}

// Future WhatsApp integration can implement NotificationChannelAdapter without changing callers.
export const whatsappPlaceholderAdapter: NotificationChannelAdapter = {
  name: "WHATSAPP_STUB",
  async send() {
    // Intentionally a no-op in v1 so the platform has zero dependency on paid messaging APIs.
  },
};

export async function createNotification(
  db: DbClient,
  params: {
    vendorId: string;
    type: string;
    title: string;
    message: string;
    channel?: string;
  }
) {
  return db.notification.create({
    data: {
      vendorId: params.vendorId,
      type: params.type,
      title: params.title,
      message: params.message,
      channel: params.channel ?? "IN_APP",
    },
  });
}
