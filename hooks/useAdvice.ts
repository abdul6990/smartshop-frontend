import { useCallback, useRef, useState } from 'react';
import { API } from '../constants/api-config';

export type Advice = { status: 'none' | 'loading' | 'ready' | 'failed'; text: string };

const NO_ADVICE: Advice = { status: 'none', text: '' };

/** The AI advice for the newest search, loaded after its products are already on screen. */
export const useAdvice = () => {
  const [advice, setAdvice] = useState<Advice>(NO_ADVICE);
  const newestRequest = useRef(0);

  const clearAdvice = useCallback(() => {
    newestRequest.current += 1;
    setAdvice(NO_ADVICE);
  }, []);

  const loadAdvice = useCallback(async (search: { search_id?: string | null; ai_prediction?: string }) => {
    const request = ++newestRequest.current;
    if (search.ai_prediction) {
      setAdvice({ status: 'ready', text: search.ai_prediction });
      return;
    }
    if (!search.search_id) {
      setAdvice(NO_ADVICE);
      return;
    }

    setAdvice({ status: 'loading', text: '' });
    let result: Advice = { status: 'failed', text: '' };
    try {
      const res = await fetch(API.advice(search.search_id));
      const data = await res.json();
      if (res.ok && data.ai_prediction) result = { status: 'ready', text: data.ai_prediction };
    } catch (error) {
      console.warn('Could not load the advice:', error);
    }
    // Advice for an earlier search must never appear above newer products.
    if (request === newestRequest.current) setAdvice(result);
  }, []);

  return { advice, loadAdvice, clearAdvice };
};
