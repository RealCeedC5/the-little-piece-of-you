import { useState } from 'react';
import type { SceneId } from '../types';
import { useStore } from '../engine/store';
import { useI18n } from '../i18n';
import { CHAPTERS, QUESTIONS_BY_CHAPTER } from '../content/chapters';
import { ACTIVITIES } from '../content/activities';
import { ACHIEVEMENTS, COLLECT_FLOWERS, FRAGMENT_MESSAGES } from '../content/collectibles';
import { answerText } from '../engine/scoring';
import { collectLetters } from '../engine/letter';
import { SCENES, SCENE_ORDER, sceneThumb } from '../scenes';
import { Modal, PixelIcon, Btn, Tri } from './ui';
import { FlowerImg } from './activities/ActivitiesB';
import { audio } from '../audio/AudioManager';

type Tab = 'memories' | 'letters' | 'scrapbook' | 'flowers' | 'stars' | 'activities' | 'achievements' | 'gallery';

export function Journal({ onClose, openActivity, visitScene }: { onClose: () => void; openActivity: (id: string) => void; visitScene: (id: SceneId) => void }) {
  const { s } = useStore(); const { t, l, lang } = useI18n();
  const [tab, setTab] = useState<Tab>('memories');
  const [openCh, setOpenCh] = useState<string | null>(null);
  const tabs: [Tab, string, string][] = [
    ['memories', t('tabMemories'), 'journal'], ['letters', t('tabLetters'), 'letter'], ['scrapbook', t('tabScrapbook'), 'camera'], ['flowers', t('tabFlowers'), 'tulip'],
    ['stars', t('tabStars'), 'star'], ['activities', t('tabActivities'), 'palette'], ['achievements', t('tabAchievements'), 'trophy'], ['gallery', t('tabGallery'), 'map'],
  ];
  const letters = collectLetters(s.answers, s.activities);
  const starGardenOpen = s.fragments.filter(f => f !== 'stargarden').length >= 10;

  return (
    <Modal onClose={onClose} wide label={t('journal')}>
      <h2 className="j-title">{t('journal')}</h2>
      <div className="tabs" role="tablist">
        {tabs.map(([id, label, icon]) => <button key={id} role="tab" aria-selected={tab === id} className={'tab ' + (tab === id ? 'on' : '')} onClick={() => { audio.sfx('page'); setTab(id); }}><PixelIcon icon={icon} size={20} />{label}</button>)}
      </div>
      <div className="j-body">
        {tab === 'memories' && (
          Object.keys(s.answers).length === 0 ? <p className="muted center">{t('noAnswersYet')}</p> :
          CHAPTERS.map(ch => {
            const qs = QUESTIONS_BY_CHAPTER[ch.id].filter(q => s.answers[q.id] !== undefined && q.kind !== 'letter');
            if (!qs.length) return null;
            const open = openCh === ch.id;
            return (
              <section key={ch.id} className="mem-ch">
                <button className="mem-head" onClick={() => setOpenCh(open ? null : ch.id)} aria-expanded={open}>
                  <span className="num">{ch.num}</span><b>{l(ch.title)}</b><span className="muted">{qs.length}</span><span className="grow" /><Tri d={open ? 'down' : 'right'} />
                </button>
                {open && <dl className="mem-list">{qs.map(q => <div key={q.id}><dt>{l(q.prompt)}</dt><dd>{answerText(q, s.answers[q.id], lang)}</dd></div>)}</dl>}
              </section>
            );
          })
        )}

        {tab === 'letters' && (
          <>
            {s.finalLetter && <article className="letter-card final"><h4><PixelIcon icon="letter" size={16} /> {t('yourLetter')}</h4><pre>{s.finalLetter[lang]}</pre></article>}
            {letters.length === 0 && !s.finalLetter && <p className="muted center">{t('noLettersYet')}</p>}
            {letters.map(x => <article key={x.id} className="letter-card"><p className="muted small">{l(x.from)}</p><p className="salute">{l(x.to)}</p><pre>{x.body}</pre><p className="signoff">{t('signOff')}</p></article>)}
          </>
        )}

        {tab === 'scrapbook' && (
          (s.activities.scrapbook?.items?.length ?? 0) === 0
            ? <div className="center"><p className="muted">{t('noScrapbook')}</p><Btn kind="primary" onClick={() => openActivity('scrapbook')}>{t('open')}</Btn></div>
            : <div className="cork">{s.activities.scrapbook.items.map((it: any) => <div key={it.id} className="scrap" style={{ ['--r' as any]: it.rot + 'deg', background: it.frame }}><span className="tape" /><span className="pic"><PixelIcon icon={it.sticker} size={44} /></span><span className="cap">{it.caption}</span></div>)}</div>
        )}

        {tab === 'flowers' && (
          <>
            <p className="counter">{t('statFlowers', { n: s.flowers.length })} / {COLLECT_FLOWERS.length}</p>
            <div className="press">
              {COLLECT_FLOWERS.map(f => { const has = s.flowers.includes(f.id); return (
                <div key={f.id} className={'pressed ' + (has ? '' : 'locked')}>
                  {has ? <FlowerImg f={f} size={40} /> : <span className="q">?</span>}
                  <b>{has ? l(f.name) : t('notFoundYet')}</b>{has && <span>{l(f.meaning)}</span>}
                </div>); })}
            </div>
          </>
        )}

        {tab === 'stars' && (
          <>
            <p className="hint">{t('starsHint')}</p>
            <p className="counter">{t('statStars', { n: s.fragments.length })} / {SCENE_ORDER.length}</p>
            <div className="stars-list">
              {SCENE_ORDER.map(id => { const has = s.fragments.includes(id); const visited = s.visitedScenes.includes(id) || id === 'window'; return (
                <div key={id} className={'star-item ' + (has ? 'found' : '')}>
                  <span className="st"><PixelIcon icon={has ? 'star' : 'starOutline'} size={32} /></span>
                  <div><b>{visited || has ? l(SCENES[id].name) : '???'}</b><p>{has ? l(FRAGMENT_MESSAGES[id]) : t('notFoundYet')}</p></div>
                </div>); })}
            </div>
          </>
        )}

        {tab === 'activities' && (
          <div className="act-grid">
            {ACTIVITIES.map(a => { const done = !!s.activities[a.id]?.done; return (
              <button key={a.id} className={'act-tile pxbox ' + (done ? 'done' : '')} onClick={() => openActivity(a.id)}>
                <PixelIcon icon={a.icon} size={40} /><b>{l(a.title)}</b><span>{done ? '✓ ' + t('finished') : t('notStarted')}</span>
              </button>); })}
          </div>
        )}

        {tab === 'achievements' && (
          <div className="ach-grid">
            {ACHIEVEMENTS.map(a => { const has = !!s.achievements[a.id]; return (
              <div key={a.id} className={'ach ' + (has ? 'got' : '')}><PixelIcon icon={has ? a.icon : 'lock'} size={36} /><div><b>{l(a.title)}</b><p>{l(a.desc)}</p></div></div>); })}
          </div>
        )}

        {tab === 'gallery' && (
          <>
            <p className="hint">{t('galleryHint')}</p>
            <div className="gallery">
              {SCENE_ORDER.map(id => {
                const secret = id === 'stargarden'; const open = secret ? starGardenOpen : (s.visitedScenes.includes(id) || id === 'window');
                return (
                  <button key={id} className={'g-item ' + (open ? '' : 'locked')} disabled={!open} onClick={() => visitScene(id)}>
                    {open ? <img src={sceneThumb(id, 0, true)} alt="" /> : <span className="g-lock"><PixelIcon icon={secret ? 'sparkle' : 'lock'} size={32} /></span>}
                    <span>{open ? l(SCENES[id].name) : secret ? t('secretPlace') : t('locked')}</span>
                    {secret && !open && <small>{t('starGardenLocked')}</small>}
                  </button>);
              })}
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
