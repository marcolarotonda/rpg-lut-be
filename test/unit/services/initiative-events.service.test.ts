import { createInitiativeEventsService } from '@/service/initiative-events.service.js';
import { describe, expect, it, vi } from 'vitest';

describe('createInitiativeEventsService', () => {
    it('does nothing when emitChange is called before any listener is registered', () => {
        const events = createInitiativeEventsService();

        expect(() => events.emitChange()).not.toThrow();
    });

    it('invokes the registered listener when a change is emitted', () => {
        const events = createInitiativeEventsService();
        const listener = vi.fn();

        events.onChange(listener);
        events.emitChange();

        expect(listener).toHaveBeenCalledOnce();
    });

    it('replaces the previous listener when onChange is called again', () => {
        const events = createInitiativeEventsService();
        const firstListener = vi.fn();
        const secondListener = vi.fn();

        events.onChange(firstListener);
        events.onChange(secondListener);
        events.emitChange();

        expect(firstListener).not.toHaveBeenCalled();
        expect(secondListener).toHaveBeenCalledOnce();
    });
});
