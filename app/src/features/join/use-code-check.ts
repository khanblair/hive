import { useEffect, useState } from 'react';
import { checkCode, ServerRefusal } from '../../data/actions';
import { codeShape, normaliseCode } from '../../data/codes';
import { message, messageFor } from '../../data/messages';

export type CodeState = { status: 'idle' | 'checking' | 'ok' } | { status: 'bad'; error: string };

type Answer = { code: string; state: CodeState };

/** Asks the server about the code as soon as it is fully typed. */
export function useCodeCheck(typed: string): CodeState {
  const [answer, setAnswer] = useState<Answer>();
  const shape = codeShape(typed);
  const code = normaliseCode(typed);

  useEffect(() => {
    if (shape !== 'ask') return;
    let current = true;
    // A short wait, so a correction does not cost a try.
    const timer = setTimeout(async () => {
      let state: CodeState;
      try {
        await checkCode(code);
        state = { status: 'ok' };
      } catch (failure) {
        state = { status: 'bad', error: failure instanceof ServerRefusal ? message(failure.code) : messageFor(failure) };
      }
      if (current) setAnswer({ code, state });
    }, 350);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [code, shape]);

  if (shape === 'wait') return { status: 'idle' };
  if (shape === 'wrong') return { status: 'bad', error: message('code_unknown') };
  return answer?.code === code ? answer.state : { status: 'checking' };
}
