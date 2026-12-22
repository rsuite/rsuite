import React from 'react';
import '@/styles/index.scss';
import { createRoot } from 'react-dom/client';
import { fireEvent, screen, waitFor } from '@testing-library/dom';

export type Log = (message: string) => void;
export const button = (name: string) => screen.getByRole('button', { name });
export const change = (input: HTMLElement, value: string) =>
  fireEvent.change(input, { target: { value } });
export function check(ok: unknown, message: string) {
  if (!ok) throw new Error(message);
}
export const eventually = (test: () => unknown, message: string) =>
  waitFor(() => check(test(), message), { timeout: 2400 });
export const delay = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
export function deferred<T>() {
  let finish!: (value: T) => void;
  const promise = new Promise<T>(resolve => {
    finish = resolve;
  });
  return { promise, finish };
}

export function start<P extends object>(
  App: React.ComponentType<P>,
  demo: NoInfer<P>,
  run: (render: (props: P) => void, log: Log) => Promise<void>
) {
  const root = createRoot(document.getElementById('root')!);
  const render = (props: P) => root.render(<App {...props} />);
  if (location.hash === '#demo') return render(demo);

  const report = document.body.appendChild(document.createElement('pre'));
  report.id = 'report';
  const log: Log = message => report.append(message + '\n');
  run(render, log).then(
    () => {
      report.dataset.result = 'pass';
    },
    error => {
      const message = String(error?.message ?? error).split('\n')[0];
      log('FAIL ' + message);
      report.dataset.result = 'fail';
    }
  );
}
