import { useI18n } from '../../i18n';
import { useStore } from '../../engine/store';
import { ACT_BY_ID } from '../../content/activities';
import { Modal, PixelIcon, Btn } from '../ui';
import { LetterActivity, Soundtrack, FiveLoves, Scrapbook, SmileJar, BucketList, PersonalObjects, type ActProps } from './ActivitiesA';
import { DreamRoom, Garden, PixelHome, ImaginaryWorld, FictionalWeather, PeacefulDay, Bouquet } from './ActivitiesB';

/** Activity registry: add an activity by adding its content entry and a component here. */
export const ACTIVITY_COMPONENTS: Record<string, (p: ActProps) => JSX.Element> = {
  letterYounger: p => <LetterActivity {...p} kind="younger" />,
  letterFuture: p => <LetterActivity {...p} kind="future" />,
  soundtrack: Soundtrack, fiveLoves: FiveLoves, scrapbook: Scrapbook, smileJar: SmileJar, bucketList: BucketList,
  personalObjects: PersonalObjects, dreamRoom: DreamRoom, garden: Garden, pixelHome: PixelHome,
  imaginaryWorld: ImaginaryWorld, fictionalWeather: FictionalWeather, peacefulDay: PeacefulDay, bouquet: Bouquet,
};

export function ActivityModal({ id, onClose }: { id: string; onClose: () => void }) {
  const { l, t } = useI18n(); const { s, dispatch } = useStore();
  const a = ACT_BY_ID[id]; const Comp = ACTIVITY_COMPONENTS[id];
  if (!a || !Comp) return null;
  return (
    <Modal onClose={onClose} wide label={l(a.title)}>
      <div className="act-head"><PixelIcon glyph={a.icon} size={44} /><div><h2>{l(a.title)}</h2><p className="muted">{l(a.desc)}</p></div></div>
      <div className="act-body"><Comp data={s.activities[id]} save={d => dispatch({ type: 'activity', id, data: d })} close={onClose} /></div>
      <div className="row end mt"><Btn kind="primary" onClick={onClose} sound="select">{t('done')}</Btn></div>
    </Modal>
  );
}
