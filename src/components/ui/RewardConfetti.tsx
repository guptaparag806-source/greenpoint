import confetti from 'canvas-confetti';

export const triggerEcoConfetti = () => {
  // Emerald, Forest Green, Gold, Lime eco palette
  const colors = ['#20A85A', '#126B3A', '#65C466', '#F59E0B', '#E8F5E7'];

  confetti({
    particleCount: 80,
    spread: 70,
    origin: { y: 0.6 },
    colors: colors,
    ticks: 200,
    gravity: 1.1,
    scalar: 1.1,
    shapes: ['circle', 'square'],
  });

  // Second delayed burst for celebratory depth
  setTimeout(() => {
    confetti({
      particleCount: 50,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: colors,
    });
    confetti({
      particleCount: 50,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: colors,
    });
  }, 180);
};
