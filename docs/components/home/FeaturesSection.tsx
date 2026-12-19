import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { Avatar, AvatarGroup, Button, Toggle } from 'rsuite';
import {
  LuAccessibility,
  LuAperture,
  LuArrowRight,
  LuArrowUpRight,
  LuBell,
  LuBellOff,
  LuCalendarDays,
  LuCheck,
  LuClock,
  LuGlobe,
  LuLanguages,
  LuToggleRight,
  LuUsers,
  LuVideo
} from 'react-icons/lu';
import Link from '@/components/Link';
import { useApp } from '@/hooks/useApp';
import Photo, { photographers } from './AlpinePhoto';
import styles from './FeaturesSection.module.scss';

// Calendar uses local time, which can differ from the build server.
const Calendar = dynamic(() => import('rsuite').then(module => module.Calendar), { ssr: false });

const sessions = [
  { time: '07:00', tile: 3 },
  { time: '14:00', tile: 1 },
  { time: '17:30', tile: 0 },
  { time: '21:00', tile: 4 }
];

function Cover({ active }: { active: number }) {
  const {
    locales: { home }
  } = useApp();
  return (
    <div className={styles.cover}>
      {sessions.map(({ tile }, i) => (
        <div key={tile} className={styles.exposure} data-active={active === i}>
          <Photo tile={tile} />
        </div>
      ))}
      <div className={styles.edition}>
        <LuAperture size={23} aria-hidden />
        {home.workshop}
        <span aria-hidden>
          0{active + 1} / 0{sessions.length}
        </span>
      </div>
      <h3 aria-live="polite">{home.sessions[active]}</h3>
      <div className={styles.details}>
        <AvatarGroup stack size="sm" className={styles.crew}>
          {photographers.map((name, i) => (
            <Avatar circle key={name} role="img" aria-label={name} title={name}>
              <Photo tile={i + 5} />
            </Avatar>
          ))}
        </AvatarGroup>
        <span>
          <LuVideo aria-hidden />
          {home.video}
        </span>
        <span>
          <LuClock aria-hidden />
          {home.duration}
        </span>
      </div>
    </div>
  );
}

function Workshop() {
  const {
    locales: { home },
    language
  } = useApp();
  const [day, setDay] = useState<Date>();
  const [active, setActive] = useState(2);
  const [reminder, setReminder] = useState(true);
  const [preview, setPreview] = useState(false);
  const formatted = day?.toLocaleDateString(language === 'zh' ? 'zh-CN' : 'en-US', {
    month: 'short',
    day: 'numeric',
    weekday: preview ? 'short' : undefined,
    year: preview ? 'numeric' : undefined
  });
  const ReminderIcon = reminder ? LuBell : LuBellOff;

  return (
    <div className={styles.workshop}>
      <Cover active={active} />
      <div className={styles.panel}>
        {preview ? (
          <div className={styles.pass} role="status">
            <strong>{home.sessions[active]}</strong>
            <span>
              <LuCalendarDays aria-hidden />
              {formatted}
            </span>
            <span>
              <LuClock aria-hidden />
              {sessions[active].time} · {home.localTime}
            </span>
            <span>
              <ReminderIcon aria-hidden />
              {reminder ? home.reminderOn : home.reminderOff}
            </span>
            <p>{home.demoOnly}</p>
          </div>
        ) : (
          <div className={styles.picker}>
            <div className={styles.calendar}>
              <Calendar compact value={day} onChange={setDay} />
            </div>
            <div className={styles.sessions}>
              <div className={styles.date}>
                <strong aria-live="polite">{formatted || home.today}</strong>
                <span>
                  <LuGlobe aria-hidden />
                  {home.localTime}
                </span>
              </div>
              <div className={styles.slots} role="group" aria-label={home.workshop}>
                {sessions.map(({ time, tile }, i) => (
                  <button
                    type="button"
                    key={time}
                    aria-label={`${time} ${home.sessions[i]}`}
                    onClick={() => setActive(i)}
                    aria-pressed={i === active}
                  >
                    <span className={styles.thumb}>
                      <Photo tile={tile} />
                    </span>
                    <span>
                      <time>{time}</time>
                      <small>{home.sessions[i]}</small>
                    </span>
                    {active === i && <LuCheck aria-hidden />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
        <div className={styles.actions}>
          <Toggle checked={reminder} onChange={setReminder}>
            {home.reminder}
          </Toggle>
          <Button
            appearance="primary"
            className={styles.action}
            onClick={() => {
              if (!day) setDay(new Date());
              setPreview(!preview);
            }}
          >
            {preview ? home.editBooking : home.previewBooking}
            <LuArrowRight aria-hidden />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function FeaturesSection() {
  const {
    locales: { home }
  } = useApp();
  return (
    <section className={styles.section} id="features">
      <div className={styles.inner}>
        <div className={styles.intro}>
          <div>
            <h2>{home.featuresTitle}</h2>
            <p>{home.featuresDesc}</p>
          </div>
          <Link className={styles.more} href="/components/overview">
            {home.feature1Title} <LuArrowUpRight />
          </Link>
        </div>
        <Workshop />
        <nav className={styles.guides} aria-label={home.featuresBadge}>
          <Link href="/components/avatar">
            <LuUsers aria-hidden />
            AvatarGroup
          </Link>
          <Link href="/components/calendar">
            <LuCalendarDays aria-hidden />
            Calendar
          </Link>
          <Link href="/components/toggle">
            <LuToggleRight aria-hidden />
            Toggle
          </Link>
          <Link href="/guide/i18n">
            <LuLanguages aria-hidden />
            {home.feature3Title}
          </Link>
          <Link href="/guide/accessibility">
            <LuAccessibility aria-hidden />
            {home.feature4Title}
          </Link>
        </nav>
      </div>
    </section>
  );
}
