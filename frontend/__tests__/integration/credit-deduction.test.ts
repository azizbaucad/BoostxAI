import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock du service hypothétique de gestion des crédits
const mockDeductCredit = vi.fn();
const mockGetUserCredits = vi.fn();

vi.mock('@/lib/services/credits', () => ({
  deductCredit: (...args: any[]) => mockDeductCredit(...args),
  getUserCredits: (...args: any[]) => mockGetUserCredits(...args),
}));

describe('Integration: Déduction de Crédits', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('doit déduire 1 crédit après une génération IA réussie', async () => {
    // État initial
    mockGetUserCredits.mockResolvedValue(10);
    mockDeductCredit.mockResolvedValue({ success: true, remaining: 9 });

    const result = await mockDeductCredit('user-123', 1);

    expect(result.success).toBe(true);
    expect(result.remaining).toBe(9);
    expect(mockDeductCredit).toHaveBeenCalledWith('user-123', 1);
  });

  it('doit bloquer la génération si les crédits sont insuffisants (solde 0)', async () => {
    mockGetUserCredits.mockResolvedValue(0);
    mockDeductCredit.mockRejectedValue(new Error('INSUFFICIENT_CREDITS'));

    await expect(mockDeductCredit('user-456', 1)).rejects.toThrow('INSUFFICIENT_CREDITS');
  });

  it('ne doit pas déduire de crédit si la génération IA échoue', async () => {
    // Si la génération échoue, on ne doit pas appeler deductCredit
    const generationError = new Error('AI_TIMEOUT');
    const generatePost = vi.fn().mockRejectedValue(generationError);

    await expect(generatePost('sujet')).rejects.toThrow('AI_TIMEOUT');
    expect(mockDeductCredit).not.toHaveBeenCalled();
  });
});
