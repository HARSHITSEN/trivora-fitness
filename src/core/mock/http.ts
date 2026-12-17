import type { TransportResponse } from '@/core/api/types';

let counter = 0;
export const mockId = (prefix: string) => `${prefix}_${Date.now().toString(36)}${(counter++).toString(36)}`;

export function json(status: number, body?: unknown): TransportResponse {
  const text = body === undefined ? '' : JSON.stringify(body);
  return { status, headers: { get: () => 'application/json' }, text: async () => text };
}

export function problem(status: number, detail: string, code?: string, errors?: Record<string, string[]>) {
  return json(status, { status, title: detail, detail, code, errors, traceId: mockId('trace') });
}

export type MockMember = {
  id: string;
  firstName: string;
  lastName: string;
  gyms: { gymId: string; gymName: string; branchId: string; branchName: string }[];
};
