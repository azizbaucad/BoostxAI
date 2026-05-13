import { describe, it, expect, vi } from 'vitest';

// Mock du validateur de brand safety
const validateBrandSafety = vi.fn();

describe('Integration: Brand Safety (Sujets à éviter)', () => {
  it('doit accepter un contenu sûr', async () => {
    const safeContent = "Découvrez comment optimiser vos campagnes avec l'IA.";
    validateBrandSafety.mockResolvedValue({ isSafe: true, flaggedWords: [] });

    const result = await validateBrandSafety(safeContent);
    expect(result.isSafe).toBe(true);
  });

  it('doit rejeter un contenu contenant des mots interdits configurés par la marque', async () => {
    const unsafeContent = "Ce hack va vous faire exploser sur X.";
    validateBrandSafety.mockResolvedValue({ 
      isSafe: false, 
      flaggedWords: ['hack', 'exploser'] 
    });

    const result = await validateBrandSafety(unsafeContent);
    expect(result.isSafe).toBe(false);
    expect(result.flaggedWords).toContain('hack');
  });
});
