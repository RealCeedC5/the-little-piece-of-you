import { createRoot } from 'react-dom/client';
import { App, type Screen } from './App';
import { StoreProvider, freshState, hydrate, loadSave } from './engine/store';
import './styles/app.css';

declare global {
  interface Window { claude?: { hot?: { ready?: (fn: (d: any) => void) => void; data?: any; snapshot?: (fn: () => any) => void } } }
}

function start(data: any) {
  const initial = data?.save ? hydrate(data.save) : (loadSave() ?? freshState());
  const screen: Screen | undefined = data?.screen;
  let snap: (() => any) | null = null;
  window.claude?.hot?.snapshot?.(() => (snap ? snap() : null));
  createRoot(document.getElementById('root')!).render(
    <StoreProvider initial={initial}>
      <App initialScreen={screen} onSnapshot={fn => { snap = fn; }} />
    </StoreProvider>,
  );
}

const hot = window.claude?.hot;
if (hot?.ready) hot.ready(start); else start(hot?.data ?? {});
