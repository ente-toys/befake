'use client';
import { useMemo } from 'react';
import type { Publication } from '../_lib/state';
import { Icon } from './ui';

export function PublishingBanner({ publication }: { publication: Publication }) {
  const item = publication.post ?? publication.story!;
  const complete = publication.completedAt !== undefined;
  const type = publication.story ? 'story' : publication.post!.type;
  const elapsed = useMemo(() => Math.max(0, Date.now() - publication.startedAt), [publication.id, publication.startedAt]);
  const sharedElapsed = useMemo(() => publication.completedAt === undefined ? 0 : Math.max(0, Date.now() - publication.completedAt), [publication.completedAt]);
  const style = {
    '--sharing-duration': `${publication.readyAt - publication.startedAt}ms`,
    '--sharing-elapsed': `-${elapsed}ms`,
    '--shared-elapsed': `-${sharedElapsed}ms`,
  } as React.CSSProperties;
  return <div className={`publishing-banner ${complete ? 'shared' : ''}`} style={style} role="status" aria-live="polite" aria-label={complete ? 'Added to your story' : `Sharing your ${type}`}>
    <div className="publishing-row"><span className="publishing-preview" aria-hidden="true">{item.slides[0]}</span><span>{complete ? 'Added to your story' : 'Sharing…'}</span>{complete ? <Icon name="check" size={21}/> : <span className="spinner" aria-hidden="true"/>}</div>
    {!complete && <span className="publishing-track" aria-hidden="true"><span/></span>}
  </div>;
}
