import { vi } from 'vitest';
// Skaičiavimai priklauso nuo šios dienos (galiojančios kainos), todėl testams data pastovi.
vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-28T12:00:00') });
