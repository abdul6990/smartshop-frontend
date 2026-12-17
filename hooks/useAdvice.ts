import { useCallback, useRef, useState } from 'react';
import { API } from '../constants/api-config';

/** Buy, wait or too early to say. The server decides it with fixed rules; the AI text only explains it. */
export type Verdict = { action: 'buy' | 'fair' | 'wait' | 'unknown'; title: string; reason: string };
export type Advice = { status: 'none' | 'loading' | 'ready' | 'failed'; text: string; verdict?: Verdict | null };

const NO_ADVICE: Advice = { status: 'none', text: '' };

/** The advice for the newest search: the verdict comes with the products, the AI text a few seconds later. */
export const useAdvice = () => {
  const [advice, setAdvice] = useState<Advice>(NO_ADVICE);
  const newestRequest = useRef(0);

  const clearAdvice = useCallback(() => {
    newestRequest.current += 1;
    setAdvice(NO_ADVICE);
  }, []);

  const loadAdvice = useCallback(async (search: { search_id?: string | null; ai_prediction?: string; verdict?: Verdict | null }) => {
    const request = ++newestRequest.current;
    const { verdict } = search;
    if (search.ai_prediction) {
      setAdvice({ status: 'ready', text: search.ai_prediction, verdict });
      return;
    }
    if (!search.search_id) {
      setAdvice(NO_ADVICE);
      return;
    }

    setAdvice({ status: 'loading', text: '', verdict });
    let result: Advice = { status: 'failed', text: '', verdict };
    try {
      const res = await fetch(API.advice(search.search_id));
      const data = await res.json();
      if (res.ok && data.ai_prediction) result = { status: 'ready', text: data.ai_prediction, verdict };
    } catch (error) {
      console.warn('Could not load the advice:', error);
    }
    // Advice for an earlier search must never appear above newer products.
    if (request === newestRequest.current) setAdvice(result);
  }, []);

  return { advice, loadAdvice, clearAdvice };
};
