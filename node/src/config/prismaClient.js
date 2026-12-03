import { PrismaClient } from '@prisma/client';

let client;
let override;

export function setPrismaClient(mockClient) {
  override = mockClient;
}

export function getPrisma() {
  if (override) {
    return override;
  }

  if (!client) {
    client = new PrismaClient({
      log: process.env.NODE_ENV === 'test' ? [] : ['warn', 'error'],
    });
  }

  return client;
}

export async function disconnectPrisma() {
  if (client) {
    await client.$disconnect();
    client = undefined;
  }
}
