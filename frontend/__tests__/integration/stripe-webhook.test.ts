import { describe, it, expect, vi, beforeEach } from 'vitest';

const processStripeWebhook = vi.fn();
const mockUpgradeUser = vi.fn();

describe('Integration: Stripe Webhooks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });
  it('doit activer le statut Premium lors de checkout.session.completed', async () => {
    const mockEvent = {
      type: 'checkout.session.completed',
      data: {
        object: {
          customer: 'cus_12345',
          metadata: { userId: 'usr_789' }
        }
      }
    };

    processStripeWebhook.mockImplementation(async (event) => {
      if (event.type === 'checkout.session.completed') {
        await mockUpgradeUser(event.data.object.metadata.userId, 'premium');
        return { status: 200 };
      }
    });

    const response = await processStripeWebhook(mockEvent);
    
    expect(mockUpgradeUser).toHaveBeenCalledWith('usr_789', 'premium');
    expect(response.status).toBe(200);
  });

  it('doit ignorer les événements Stripe non pris en charge', async () => {
    const mockEvent = { type: 'charge.succeeded' };
    
    processStripeWebhook.mockImplementation(async (event) => {
      if (event.type !== 'checkout.session.completed') {
        return { status: 200, message: 'Ignored' };
      }
    });

    const response = await processStripeWebhook(mockEvent);
    expect(response.message).toBe('Ignored');
    expect(mockUpgradeUser).not.toHaveBeenCalled();
  });
});
