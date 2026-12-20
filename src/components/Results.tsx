import { useEffect, useMemo, useRef, useState } from 'react';
import { TRAITS } from '../types';
import { useStore } from '../engine/store';
import { useI18n } from '../i18n';
import { computeResult, type ResultData } from '../engine/scoring';
import { buildLetters } from '../engine/letter';
import { TRAIT_NAMES } from '../content/results';
import { FICTIONAL_WEATHERS } from '../content/activities';
import { SceneCanvas } from './SceneCanvas';
import { Btn, PixelIcon, copyText, inFrame, Confirm, pixelIconURL, saveFile, useCanDownload } from './ui';
import { sceneThumb } from '../scenes';
import { drawBouquet } from './activities/ActivitiesB';
import { audio } from '../audio/AudioManager';

export function Results({ onBack, onNewJourney }: { onBack: () => void; onNewJourney: () => void }) {
  const { s, dispatch } = useStore(); const { t, l, lang } = useI18n();
  const r = useMemo(() => computeResult(s.answers, s.activities), [s.answers, s.activities]);
  const generated = useMemo(() => buildLetters(s.answers, r), [s.answers, r]);
  const letter = s.finalLetter ?? generated;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(letter[lang]);
  const [copied, setCopied] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [card, setCard] = useState<string | null>(null);
  const canDownload = useCanDownload();

  useEffect(() => { if (!s.finalLetter) dispatch({ type: 'finalLetter', letter: generated }); if (!s.resultSeen) dispatch({ type: 'resultSeen' }); }, []);
  useEffect(() => { setDraft(letter[lang]); }, [lang, s.finalLetter]);
  useEffect(() => { let alive = true; renderCard(r, lang, s.answers && Object.keys(s.answers).length).then(u => alive && setCard(u)); return () => { alive = false; }; }, [r, lang]);

  const flash = (k: string) => { setCopied(k); audio.sfx('chime'); setTimeout(() => setCopied(null), 1800); };
  const summary = () => [
    t('resultTitle'), '',
    `${t('archetype')}: ${l(r.archetypes[0].name)} (${t('alsoABit')} ${l(r.archetypes[1].name)}, ${l(r.archetypes[2].name)})`,
    `${t('animal')}: ${l(r.animal.name)}`, `${t('flower')}: ${l(r.flower.name)}`, `${t('soulColor')}: ${l(r.color.name)}`,
    `${t('season')}: ${l(r.season.name)}`, `${t('weather')}: ${l(r.weather.name)}`, `${t('element')}: ${l(r.element.name)}`,
    `${t('storyWorld')}: ${l(r.environment.name)}`, `${t('home')}: ${l(r.home.name)}`, '',
    `${t('strengths')}:`, ...r.strengths.map(x => '• ' + l(x)),
  ].join('\n');

  const cards: [string, typeof r.animal, string][] = [
    [t('animal'), r.animal, ''], [t('flower'), r.flower, ''], [t('soulColor'), r.color, 'color'], [t('season'), r.season, ''],
    [t('weather'), r.weather, ''], [t('element'), r.element, ''], [t('storyWorld'), r.environment, ''], [t('home'), r.home, ''],
  ];
  const max = Math.max(...TRAITS.map(k => r.norm[k]));
  const theme = s.activities.soundtrack?.theme ? s.activities.soundtrack : null;
  const pixels: string[] | undefined = s.activities.pixelHome?.done ? s.activities.pixelHome.pixels : undefined;
  const weather = FICTIONAL_WEATHERS.find(w => w.id === s.activities.fictionalWeather?.pick);
  const world = s.activities.imaginaryWorld?.done ? s.activities.imaginaryWorld : null;

  return (
    <div className="results">
      <div className="results-bg"><SceneCanvas scene="starhill" phase={1} motion={!s.settings.reduceMotion} showChar={false} /></div>
      <div className="results-scroll">
        <header className="r-head reveal">
          <p className="ch-tag sparkles"><PixelIcon icon="sparkle" size={32} /><PixelIcon icon="star" size={32} /><PixelIcon icon="sparkle" size={32} /></p>
          <h1>{t('resultTitle')}</h1>
          <p>{t('resultSub', { n: r.answered })}</p>
          {r.answered < 15 && <p className="deep-note">{t('notEnough')}</p>}
        </header>

        <section className="hero-card pxbox reveal" style={{ ['--c' as any]: r.color.color }}>
          <p className="lbl">{t('archetype')}</p>
          <PixelIcon icon={r.archetypes[0].icon} size={88} />
          <h2>{l(r.archetypes[0].name)}</h2>
          <p className="big">{l(r.archetypes[0].desc)}</p>
          <p className="power"><span>{t('quietPower')}</span>{l(r.archetypes[0].power)}</p>
          <p className="also">{t('alsoABit')} <b>{l(r.archetypes[1].name)}</b> · <b>{l(r.archetypes[2].name)}</b></p>
        </section>

        <section className="r-grid">
          {cards.map(([label, item, kind], i) => (
            <article key={label} className="r-card pxbox reveal" style={{ animationDelay: `${0.08 * i}s` }}>
              <p className="lbl">{label}</p>
              {kind === 'color' ? <span className="r-swatch" style={{ background: item.color }} /> : <PixelIcon icon={item.icon} size={56} />}
              <h3>{l(item.name)}</h3>
              <p>{l(item.desc)}</p>
            </article>))}
        </section>

        <section className="r-section pxbox reveal">
          <h3>{t('constellation')}</h3>
          <div className="trait-bars">
            {[...TRAITS].sort((a, b) => r.norm[b] - r.norm[a]).map(k => (
              <div key={k} className="tb"><span>{l(TRAIT_NAMES[k])}</span><div className="bar"><i style={{ width: `${Math.round((r.norm[k] / max) * 100)}%` }} /></div></div>))}
          </div>
        </section>

        <div className="r-two">
          <section className="r-section pxbox reveal">
            <h3>{t('strengths')}</h3>
            <ul className="stars-ul">{r.strengths.map((x, i) => <li key={i}><PixelIcon icon="star" size={16} />{l(x)}</li>)}</ul>
          </section>
          {r.favorites.length > 0 && <section className="r-section pxbox reveal">
            <h3>{t('favorites')}</h3>
            <div className="chips static">{r.favorites.map((f, i) => <span key={i} className="chip">{typeof f === 'string' ? f : l(f)}</span>)}</div>
          </section>}
        </div>

        {r.insights.length > 0 && <section className="r-section pxbox reveal">
          <h3>{t('unique')}</h3>
          <ul className="stars-ul">{r.insights.map((x, i) => <li key={i}><PixelIcon icon="sparkle" size={16} />{l(x)}</li>)}</ul>
        </section>}

        {(pixels || s.activities.bouquet?.done || theme || weather || world) && <section className="r-section pxbox reveal creations">
          {pixels && <div className="mini-home">{pixels.map((c, i) => <i key={i} style={{ background: c || 'transparent' }} />)}</div>}
          {s.activities.bouquet?.done && <BouquetMini picks={s.activities.bouquet.picks} wrap={s.activities.bouquet.wrap} />}
          <div className="creation-notes">
            {world && <p><PixelIcon icon="planet" size={16} /> <b>{world.name || t('worldNamePlaceholder')}</b></p>}
            {weather && <p><PixelIcon icon={weather.icon} size={16} /> {l(weather.label)}</p>}
            {theme && <p><PixelIcon icon="music" size={16} /> {theme.name || t('trackPlaceholder')}</p>}
          </div>
        </section>}

        <section className="r-letter reveal">
          <h3>{t('letterForYou')}</h3>
          <div className="letter-paper big">
            {editing
              ? <textarea className="letter-body tall" value={draft} onChange={e => setDraft(e.target.value)} aria-label={t('editLetter')} />
              : <pre className="letter-text">{letter[lang]}</pre>}
          </div>
          <div className="row gap wrap center">
            {editing
              ? <Btn kind="primary" onClick={() => { dispatch({ type: 'finalLetter', letter: { ...letter, [lang]: draft } }); setEditing(false); flash('saved'); }}>{t('saveLetter')}</Btn>
              : <Btn onClick={() => { setDraft(letter[lang]); setEditing(true); }}><PixelIcon icon="pencil" size={16} /> {t('editLetter')}</Btn>}
            <Btn kind="soft" onClick={() => { dispatch({ type: 'finalLetter', letter: generated }); setEditing(false); }}><PixelIcon icon="refresh" size={16} /> {t('resetLetter')}</Btn>
            <Btn kind="soft" onClick={() => copyText(letter[lang]).then(ok => ok && flash('letter'))}>{copied === 'letter' ? t('copied') : <><PixelIcon icon="copy" size={16} /> {t('copyLetter')}</>}</Btn>
            {canDownload && <Btn kind="soft" onClick={() => saveFile(lang === 'th' ? 'จดหมายถึงคุณ.txt' : 'A Little Piece of You - letter.txt', letter[lang])}><PixelIcon icon="download" size={16} /> {t('download')}</Btn>}
          </div>
          {copied === 'saved' && <p className="saved-note center">{t('letterSaved')}</p>}
        </section>

        <section className="r-share pxbox reveal">
          <h3>{t('shareCard')}</h3>
          {card && <img src={card} className="share-card" alt={t('shareCard')} />}
          <p className="hint">{t('shareCardHint')}</p>
          <div className="row gap wrap center">
            <Btn kind="soft" onClick={() => copyText(summary()).then(ok => ok && flash('sum'))}>{copied === 'sum' ? t('copied') : <><PixelIcon icon="copy" size={16} /> {t('copySummary')}</>}</Btn>
            {canDownload && card && <Btn kind="soft" onClick={() => saveFile('A Little Piece of You.png', card)}><PixelIcon icon="download" size={16} /> {t('download')}</Btn>}
            {!inFrame && 'share' in navigator && <Btn kind="soft" onClick={() => (navigator as any).share({ title: t('resultTitle'), text: summary() }).catch(() => {})}><PixelIcon icon="share" size={16} /> {t('share')}</Btn>}
          </div>
        </section>

        <p className="disclaimer">{t('resultDisclaimer')}</p>
        <div className="row gap wrap center r-end">
          <Btn kind="ghost" onClick={onBack} sound="back">{t('backToJourney')}</Btn>
          <Btn kind="primary" onClick={() => setConfirm(true)}>{t('newJourney')}</Btn>
        </div>
      </div>
      {confirm && <Confirm text={t('newJourneyConfirm')} onNo={() => setConfirm(false)} onYes={() => { setConfirm(false); onNewJourney(); }} />}
    </div>
  );
}

function BouquetMini({ picks, wrap }: { picks: string[]; wrap: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const g = ref.current?.getContext('2d'); if (g) drawBouquet(g, picks, wrap); }, [picks, wrap]);
  return <canvas ref={ref} width={160} height={180} className="bq-canvas small" />;
}

/** Draws the shareable pixel result card. */
async function renderCard(r: ResultData, lang: 'en' | 'th', _n: number): Promise<string> {
  try { await (document as any).fonts?.ready; } catch {}
  const Wc = 600, Hc = 860; const c = document.createElement('canvas'); c.width = Wc; c.height = Hc; const g = c.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  const bg = await loadImg(sceneThumb('starhill', 1, false));
  g.drawImage(bg, 0, 0, Wc, Math.round(Wc * 180 / 320));
  const grd = g.createLinearGradient(0, 300, 0, Hc); grd.addColorStop(0, '#1d1a3e'); grd.addColorStop(1, '#2e2452'); g.fillStyle = grd; g.fillRect(0, 300, Wc, Hc - 300);
  g.fillStyle = 'rgba(15,12,35,0.35)'; g.fillRect(0, 0, Wc, 300);
  const font = (px: number, w = 600) => `${w} ${px}px "Pixelify Sans","Mali",sans-serif`;
  g.textAlign = 'center'; g.fillStyle = '#fff6e0';
  g.font = font(40, 700); g.fillText(lang === 'th' ? 'เศษเสี้ยวเล็ก ๆ ของคุณ' : 'A Little Piece of You', Wc / 2, 70);
  const ai = await loadImg(pixelIconURL(r.archetypes[0].icon ?? 'sparkle') ?? ''); if (ai.width) g.drawImage(ai, Wc / 2 - 60, 100, 120, 120);
  g.font = font(34, 700); g.fillStyle = r.color.color ?? '#ffd98a'; g.fillText(r.archetypes[0].name[lang], Wc / 2, 268);
  // border
  g.fillStyle = '#fff6e0'; [[0, 0, Wc, 8], [0, Hc - 8, Wc, 8], [0, 0, 8, Hc], [Wc - 8, 0, 8, Hc]].forEach(([x, y, w, h]) => g.fillRect(x, y, w, h));
  const rows: [string, string, string | undefined, string | undefined][] = [
    [lang === 'th' ? 'สัตว์' : 'Animal', r.animal.name[lang], r.animal.icon, undefined],
    [lang === 'th' ? 'ดอกไม้' : 'Flower', r.flower.name[lang], r.flower.icon, undefined],
    [lang === 'th' ? 'สีแห่งจิตวิญญาณ' : 'Soul color', r.color.name[lang], undefined, r.color.color],
    [lang === 'th' ? 'ฤดูกาล' : 'Season', r.season.name[lang], r.season.icon, undefined],
    [lang === 'th' ? 'สภาพอากาศ' : 'Weather', r.weather.name[lang], r.weather.icon, undefined],
    [lang === 'th' ? 'ธาตุ' : 'Element', r.element.name[lang], r.element.icon, undefined],
    [lang === 'th' ? 'บ้านในจินตนาการ' : 'Imaginary home', r.home.name[lang], r.home.icon, undefined],
  ];
  let y = 340;
  for (const [label, name, icon, color] of rows) {
    g.fillStyle = 'rgba(255,246,224,0.08)'; g.fillRect(40, y - 34, Wc - 80, 60);
    if (icon) { const im = await loadImg(pixelIconURL(icon) ?? ''); if (im.width) g.drawImage(im, 56, y - 28, 48, 48); }
    if (color) { g.fillStyle = '#2b2238'; g.fillRect(58, y - 26, 44, 44); g.fillStyle = color; g.fillRect(62, y - 22, 36, 36); }
    g.textAlign = 'left'; g.fillStyle = '#b9a3e3'; g.font = font(18, 500); g.fillText(label, 124, y - 8);
    g.fillStyle = '#fff6e0'; g.font = font(24, 700); g.fillText(name, 124, y + 18);
    y += 70;
  }
  g.textAlign = 'center'; g.fillStyle = '#b9a3e3'; g.font = font(16, 500);
  g.fillText(new Date().toLocaleDateString(lang === 'th' ? 'th-TH' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' }), Wc / 2, Hc - 32);
  return c.toDataURL('image/png');
}
function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise(res => { const i = new Image(); if (!src) { res(i); return; } i.onload = () => res(i); i.onerror = () => res(i); i.src = src; });
}
