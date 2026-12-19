import React, { useState } from 'react';
import { Avatar, Button, Progress, Rate, Toggle } from 'rsuite';
import { LuAperture, LuCheck, LuChevronRight, LuUndo2 } from 'react-icons/lu';
import { useApp } from '@/hooks/useApp';
import Photo, { photographers } from './AlpinePhoto';
import styles from './PhotoStudio.module.scss';

const shots = [
  { tile: 3, author: 0, camera: '35 mm  ·  ƒ/5.6  ·  ISO 200' },
  { tile: 1, author: 1, camera: '50 mm  ·  ƒ/8  ·  ISO 100' },
  { tile: 2, author: 2, camera: '85 mm  ·  ƒ/11  ·  ISO 160' },
  { tile: 0, author: 1, camera: '70 mm  ·  ƒ/8  ·  ISO 200' },
  { tile: 4, author: 0, camera: '24 mm  ·  ƒ/1.8  ·  ISO 3200' }
];

interface StudioProps {
  colors: string[];
  color: string;
  onColor: (hex: string) => void;
}

export default function PhotoStudio({ colors, color, onColor }: StudioProps) {
  const {
    locales: { home }
  } = useApp();
  const [selected, select] = useState(1);
  const [reviews, setReviews] = useState(() =>
    shots.map((_, i) => ({
      approved: i === 0 || i === 3,
      favorite: i === 1 || i === 3,
      rating: [5, 4, 3, 5, 0][i]
    }))
  );
  const names = [
    home.sessions[0],
    home.sessions[1],
    home.glacier,
    home.sessions[2],
    home.sessions[3]
  ];
  const { tile, author, camera } = shots[selected];
  const review = reviews[selected];
  const count = reviews.filter(item => item.approved).length;

  function update(changes: Partial<typeof review>) {
    setReviews(list => list.map((item, i) => (i === selected ? { ...item, ...changes } : item)));
  }

  return (
    <div className={styles.studio}>
      <div className={styles.header}>
        <LuAperture size={22} aria-hidden />
        <strong>Alpine Studio</strong>
        <LuChevronRight aria-hidden />
        <span>{home.photoReview}</span>
        <div className={styles.swatches} role="group" aria-label={home.themePrimaryColor}>
          {colors.map(hex => (
            <button
              key={hex}
              type="button"
              aria-label={home.themePrimaryColor + ' ' + hex}
              aria-pressed={color === hex}
              style={{ backgroundColor: hex }}
              onClick={() => onColor(hex)}
            />
          ))}
        </div>
      </div>
      <div className={styles.workspace}>
        <div className={styles.list}>
          <div className={styles.progress}>
            <div aria-live="polite">
              {home.approved}
              <span>
                {count} / {shots.length}
              </span>
            </div>
            <Progress
              percent={(100 * count) / shots.length}
              showInfo={false}
              strokeColor="var(--rs-primary-500)"
              strokeWidth={4}
              aria-label={home.approved}
            />
          </div>
          {shots.map((shot, i) => (
            <button
              key={shot.tile}
              type="button"
              aria-pressed={selected === i}
              onClick={() => select(i)}
              aria-label={names[i] + (reviews[i].approved ? ' · ' + home.approved : '')}
            >
              <span className={styles.thumb}>
                <Photo tile={shot.tile} />
              </span>
              <span>{names[i]}</span>
              {reviews[i].approved && <LuCheck aria-hidden />}
            </button>
          ))}
        </div>
        <div className={styles.lightbox} role="img" aria-label={names[selected]}>
          <Photo tile={tile} />
          <span dir="ltr">ALP_000{selected + 1}.RAW</span>
        </div>
        <div className={styles.inspector}>
          <div>
            <h3 aria-live="polite">{names[selected]}</h3>
            <div className={styles.author}>
              <Avatar size="sm" circle>
                <Photo tile={5 + author} />
              </Avatar>
              {photographers[author]}
            </div>
          </div>
          <div className={styles.camera}>
            {home.cameraSettings}
            <span dir="ltr">{camera}</span>
          </div>
          <div className={styles.review}>
            <Rate
              size="sm"
              key={tile}
              value={review.rating}
              color="var(--rs-primary-500)"
              aria-label={home.rating}
              onChange={(rating, event) => {
                if (event.type === 'keydown') update({ rating });
              }}
              onClick={event => {
                // A touch can select a star without first previewing it on hover.
                const star = (event.target as Element).closest('[role="radio"]');
                if (!star) return;
                const rating = Number(star.getAttribute('aria-posinset'));
                update({ rating: rating === review.rating ? 0 : rating });
              }}
            />
            <Toggle size="sm" checked={review.favorite} onChange={favorite => update({ favorite })}>
              {home.favorite}
            </Toggle>
          </div>
          <Button
            appearance={review.approved ? 'default' : 'primary'}
            onClick={() => update({ approved: !review.approved })}
            startIcon={review.approved ? <LuUndo2 /> : <LuCheck />}
          >
            {review.approved ? home.undoApproval : home.approve}
          </Button>
        </div>
      </div>
    </div>
  );
}
