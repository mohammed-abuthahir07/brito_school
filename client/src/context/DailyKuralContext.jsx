import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { publicService } from '../services/publicService';
import { isAbortError } from '../utils/userFacingError';

const DailyKuralContext = createContext(null);
const FIVE_MINUTES_MS = 5 * 60 * 1000;
const SEEN_PREFIX = 'brito-daily-kural-seen:';

const pickKural = (payload) => {
  if (!payload) return null;
  if (payload.kural && (payload.kural.tamil_text || payload.kural.kural_number)) {
    return payload.kural;
  }
  return null;
};

const seenStorageKey = (displayDate) => (displayDate ? `${SEEN_PREFIX}${displayDate}` : null);

const hasSeenDailyPopup = (displayDate) => {
  const key = seenStorageKey(displayDate);
  if (!key || typeof sessionStorage === 'undefined') return false;
  return sessionStorage.getItem(key) === '1';
};

const markDailyPopupSeen = (displayDate) => {
  const key = seenStorageKey(displayDate);
  if (!key || typeof sessionStorage === 'undefined') return;
  sessionStorage.setItem(key, '1');
};

export const DailyKuralProvider = ({ children }) => {
  const [kural, setKural] = useState(null);
  const [sequence, setSequence] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const kuralRef = useRef(null);
  const sequenceRef = useRef(null);
  const loadIdRef = useRef(0);

  useEffect(() => {
    kuralRef.current = kural;
  }, [kural]);

  useEffect(() => {
    sequenceRef.current = sequence;
  }, [sequence]);

  const loadDailyKural = useCallback(async (signal) => {
    const loadId = ++loadIdRef.current;
    setError(null);
    try {
      const daily = await publicService.getDailyKural({ signal });
      if (signal?.aborted || loadId !== loadIdRef.current) return;

      const verse = pickKural(daily);
      const nextSequence = daily?.sequence || null;
      setSequence(nextSequence);
      setKural(verse);
      if (verse && !hasSeenDailyPopup(nextSequence?.displayDate)) {
        setModalOpen(true);
      }
    } catch (err) {
      if (isAbortError(err) || signal?.aborted || loadId !== loadIdRef.current) return;
      setKural(null);
      setError(err.message || 'Unable to load today’s Thirukkural. Please try again.');
    } finally {
      if (!signal?.aborted && loadId === loadIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    loadDailyKural(controller.signal);

    const intervalId = window.setInterval(() => {
      const refreshController = new AbortController();
      loadDailyKural(refreshController.signal);
    }, FIVE_MINUTES_MS);

    return () => {
      controller.abort();
      window.clearInterval(intervalId);
    };
  }, [loadDailyKural]);

  const closeModal = () => {
    markDailyPopupSeen(sequenceRef.current?.displayDate);
    setModalOpen(false);
  };

  const openModal = () => {
    if (kuralRef.current) {
      setModalOpen(true);
    }
  };

  const retry = () => {
    setLoading(true);
    loadDailyKural();
  };

  return (
    <DailyKuralContext.Provider
      value={{
        kural,
        sequence,
        loading,
        error,
        modalOpen,
        openModal,
        closeModal,
        retry,
      }}
    >
      {children}
    </DailyKuralContext.Provider>
  );
};

export const useDailyKural = () => {
  const context = useContext(DailyKuralContext);
  if (!context) {
    throw new Error('useDailyKural must be used within a DailyKuralProvider');
  }
  return context;
};
