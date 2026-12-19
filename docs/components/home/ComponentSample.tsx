import React, { useState, useEffect } from 'react';
import {
  Avatar,
  Button,
  Checkbox,
  Col,
  Grid,
  ProgressCircle,
  Rate,
  Row,
  Slider,
  Text,
  Toggle
} from 'rsuite';
import {
  LuChevronsLeftRight,
  LuCheck,
  LuCopy,
  LuMoon,
  LuPause,
  LuPlay,
  LuRotateCcw,
  LuSun
} from 'react-icons/lu';
import { useApp } from '@/hooks/useApp';
import useClipboard from '@/hooks/useClipboard';
import type { SampleName } from './ComponentDeck';
import Photo, { photographers } from './AlpinePhoto';
import styles from './ComponentSample.module.scss';

interface SceneProps {
  showCode: boolean;
}

function Scene({
  showCode,
  code,
  children
}: SceneProps & { code: string; children: React.ReactNode }) {
  const {
    locales: { home }
  } = useApp();
  const { copyToClipboard, copied } = useClipboard();
  return (
    <div className={styles.scene}>
      {showCode ? (
        <div className={styles.source}>
          <pre dir="ltr">
            {code.split(/("[^"]*"|\{[^{}]*\}|<\/?\w+)/g).map((token, i) =>
              i % 2 ? (
                <b key={i} data-type={token[0]}>
                  {token}
                </b>
              ) : (
                token
              )
            )}
          </pre>
          <button type="button" onClick={() => copyToClipboard(code)}>
            {copied ? <LuCheck /> : <LuCopy />}
            {copied ? home.themeCopied : home.copyCode}
          </button>
        </div>
      ) : (
        children
      )}
    </div>
  );
}

const families = ['Georgia, serif', 'Helvetica Neue, Arial, sans-serif', 'Menlo, monospace'];
function Poster({ showCode }: SceneProps) {
  const {
    locales: { home }
  } = useApp();
  const [type, setType] = useState(0);
  const [size, setSize] = useState(21);
  return (
    <Scene
      showCode={showCode}
      code={`<Text
  size="${size}cqw"
  style={{ fontFamily: "${families[type]}" }}
>
  Alpine
</Text>`}
    >
      <Photo tile={0} />
      <div className={styles.poster}>
        <Text as="span" size={size + 'cqw'} style={{ fontFamily: families[type] }}>
          Alpine
        </Text>
        <small>DOLOMITES &nbsp; / &nbsp; ITALIA</small>
      </div>
      <div className={styles.typeControls}>
        <div className={styles.segment}>
          {home.typeface.map((family, i) => (
            <button type="button" key={i} aria-pressed={i === type} onClick={() => setType(i)}>
              {family}
            </button>
          ))}
        </div>
        <Slider
          min={12}
          max={26}
          value={size}
          onChange={setSize}
          tooltip={false}
          aria-label={home.fontSize}
          progress
        />
      </div>
    </Scene>
  );
}

function Gallery({ showCode }: SceneProps) {
  const {
    locales: { home }
  } = useApp();
  const [span, setSpan] = useState(15);
  return (
    <Scene
      showCode={showCode}
      code={`<Grid fluid>
  <Row gutter={4}>
    <Col xs={${span}}>…</Col>
    <Col xs={${24 - span}}>…</Col>
  </Row>
  <Row gutter={4}>
    <Col xs={${24 - span}}>…</Col>
    <Col xs={${span}}>…</Col>
  </Row>
</Grid>`}
    >
      <Grid fluid className={styles.gallery}>
        {[span, 24 - span].map((width, row) => (
          <Row key={row} gutter={4}>
            <Col xs={width}>
              <div>
                <Photo tile={row * 2} />
              </div>
            </Col>
            <Col xs={24 - width}>
              <div>
                <Photo tile={row * 2 + 1} />
              </div>
            </Col>
          </Row>
        ))}
      </Grid>
      <div className={styles.segment}>
        {[15, 12, 9].map((n, i) => (
          <button
            type="button"
            key={n}
            aria-label={home.layouts[i]}
            aria-pressed={span === n}
            onClick={() => setSpan(n)}
          >
            <svg width="26" height="18" viewBox="0 0 26 18" fill="currentColor">
              <rect width={n} height="8" rx="1.5" />
              <rect x={n + 2} width={24 - n} height="8" rx="1.5" />
              <rect y="10" width={24 - n} height="8" rx="1.5" />
              <rect x={26 - n} y="10" width={n} height="8" rx="1.5" />
            </svg>
          </button>
        ))}
      </div>
    </Scene>
  );
}

function ExportPhotos({ showCode }: SceneProps) {
  const {
    locales: { home }
  } = useApp();
  const [value, setValue] = useState(64);
  const [running, setRunning] = useState(false);
  const done = value === 100;
  useEffect(() => {
    if (!running || done || showCode) return;
    const id = setInterval(() => setValue(n => Math.min(n + 1, 100)), 120);
    return () => clearInterval(id);
  }, [running, done, showCode]);

  return (
    <Scene
      showCode={showCode}
      code={`<ProgressCircle
  percent={${value}}
  strokeColor="#fff"
  strokeWidth={4}
  trailColor="#ffffff35"
/>`}
    >
      <Photo tile={2} />
      <div className={styles.export}>
        <ProgressCircle
          percent={value}
          width={142}
          w={142}
          strokeWidth={4}
          trailColor="#ffffff35"
          strokeColor="#fff"
          aria-label={home.exporting}
          renderInfo={n => <strong>{n}%</strong>}
        />
        <button
          type="button"
          onClick={() => {
            if (done) setValue(0);
            setRunning(done || !running);
          }}
        >
          {done ? <LuRotateCcw /> : running ? <LuPause /> : <LuPlay />}
          {done ? home.replayExport : running ? home.pauseExport : home.exporting}
        </button>
      </div>
    </Scene>
  );
}

function PackingList({ showCode }: SceneProps) {
  const {
    locales: { home }
  } = useApp();
  const [packed, setPacked] = useState([true, true, false, false]);
  const count = packed.filter(Boolean).length;
  return (
    <Scene
      showCode={showCode}
      code={`<>\n${home.equipment.map((item, i) => `  <Checkbox defaultChecked={${packed[i]}}>\n    ${item}\n  </Checkbox>`).join('\n')}\n</>`}
    >
      <Photo tile={3} />
      <div className={styles.list}>
        <strong>
          {home.kit}
          <span aria-live="polite">{count} / 4</span>
        </strong>
        {home.equipment.map((item, i) => (
          <Checkbox
            key={i}
            checked={packed[i]}
            onChange={(_, next) => setPacked(packed.map((v, j) => (i === j ? next : v)))}
          >
            {item}
          </Checkbox>
        ))}
      </div>
    </Scene>
  );
}

function Team({ showCode }: SceneProps) {
  const {
    locales: { home }
  } = useApp();
  const [person, setPerson] = useState(0);
  const name = photographers[person];
  return (
    <Scene
      showCode={showCode}
      code={`<Avatar
  circle
  src="/images/alpine-crew.webp"
  alt="${name}"
  imgProps={{ style: {
    width: "200%", height: "200%",
    maxWidth: "none", flexShrink: 0,
    transform: "translate(${person === 1 ? 25 : -25}%, ${person === 0 ? 25 : -25}%)"
  } }}
/>`}
    >
      <Photo key={person} tile={person + 5} />
      <div className={styles.team}>
        <div aria-live="polite">
          <strong>{name}</strong>
          <span>{home.crew[person]}</span>
        </div>
        <div className={styles.avatars}>
          {photographers.map((title, i) => (
            <button
              type="button"
              key={title}
              aria-label={title}
              aria-pressed={i === person}
              onClick={() => setPerson(i)}
            >
              <Avatar circle as="span">
                <Photo tile={i + 5} />
              </Avatar>
            </button>
          ))}
        </div>
      </div>
    </Scene>
  );
}

function Compare({ showCode }: SceneProps) {
  const {
    locales: { home },
    theme: [, direction]
  } = useApp();
  const [percent, setPercent] = useState(43);
  const split = (direction === 'rtl' ? 100 - percent : percent) + '%';
  return (
    <Scene
      showCode={showCode}
      code={`<Slider
  defaultValue={${percent}}
  tooltip={false}
  aria-label="${home.comparison}"
/>`}
    >
      <Photo tile={1} />
      <div className={styles.mono} style={{ clipPath: 'inset(0 calc(100% - ' + split + ') 0 0)' }}>
        <Photo tile={1} />
      </div>
      <div className={styles.split} style={{ left: split }} />
      <div className={styles.compare}>
        <div dir="ltr">
          <span>{home.mono}</span>
          <span>{home.color}</span>
        </div>
        <Slider
          handleTitle={<LuChevronsLeftRight aria-hidden />}
          value={percent}
          onChange={setPercent}
          tooltip={false}
          aria-label={home.comparison}
        />
      </div>
    </Scene>
  );
}

function Review({ showCode }: SceneProps) {
  const {
    locales: { home }
  } = useApp();
  const [rating, setRating] = useState(4);
  return (
    <Scene
      showCode={showCode}
      code={`<Rate
  defaultValue={${rating}}
  color="#ffcf72"
  aria-label="${home.rateShot}"
/>`}
    >
      <Photo tile={3} />
      <div className={styles.review}>
        <span>{home.rateShot}</span>
        <Rate color="#ffcf72" value={rating} onChange={setRating} aria-label={home.rateShot} />
      </div>
    </Scene>
  );
}

function Camera({ showCode }: SceneProps) {
  const {
    locales: { home }
  } = useApp();
  const [frame, setFrame] = useState(0);
  return (
    <Scene
      showCode={showCode}
      code={`const [frame, setFrame] = useState(${frame})

<Button
  aria-label="${home.shutter}"
  onClick={() => setFrame(n => (n + 1) % 4)}
>
  ${home.shutter}
</Button>`}
    >
      <Photo tile={frame} />
      <div key={frame} className={styles.focus} aria-hidden>
        +
      </div>
      <div className={styles.camera} dir="ltr">
        <span>
          ISO 100
          <br />
          ƒ/2.8
        </span>
        <Button
          className={styles.shutter}
          aria-label={home.shutter}
          title={home.shutter}
          onClick={() => setFrame((frame + 1) % 4)}
        />
        <span aria-live="polite">0{frame + 1} / 04</span>
      </div>
    </Scene>
  );
}

function Nightfall({ showCode }: SceneProps) {
  const {
    locales: { home }
  } = useApp();
  const [night, setNight] = useState(true);
  return (
    <Scene
      showCode={showCode}
      code={`<Toggle
  size="lg"
  defaultChecked={${night}}
  aria-label="${home.night}"
/>`}
    >
      <Photo tile={0} />
      <div className={styles.night} style={{ opacity: night ? 1 : 0 }}>
        <Photo tile={4} />
      </div>
      <div className={styles.time}>
        <div aria-live="polite">
          <strong>{night ? '23:48' : '18:42'}</strong>
          <span>{night ? home.nightTime : home.dayTime}</span>
        </div>
        <div className={styles.switch}>
          <LuSun />
          <Toggle size="lg" checked={night} onChange={setNight} aria-label={home.night} />
          <LuMoon />
        </div>
      </div>
    </Scene>
  );
}

const samples = {
  Text: Poster,
  Grid: Gallery,
  ProgressCircle: ExportPhotos,
  Checkbox: PackingList,
  Avatar: Team,
  Slider: Compare,
  Rate: Review,
  Button: Camera,
  Toggle: Nightfall
};

export default function ComponentSample({ name, showCode }: SceneProps & { name: SampleName }) {
  const Demo = samples[name];
  return <Demo showCode={showCode} />;
}
