import React, { useRef, useState } from 'react';
import { Button } from 'rsuite';
import {
  LuArrowUpRight,
  LuTerminal,
  LuFigma,
  LuCable,
  LuCopy,
  LuCheck,
  LuArrowLeft,
  LuArrowRight,
  LuMousePointer2,
  LuFileJson
} from 'react-icons/lu';
import { SiAnthropic, SiReact, SiCss3, SiVisualstudiocode } from 'react-icons/si';
import Link from '@/components/Link';
import Logo from '@/components/Logo';
import useClipboard from '@/hooks/useClipboard';
import { useApp } from '@/hooks/useApp';
import Photo from './AlpinePhoto';
import styles from './EcosystemSection.module.scss';

const shots = [3, 1, 0, 4, 2];
const colors = ['#245BD6', '#7243C5', '#107663', '#BB4230', '#202125'];

const server = { command: 'npx', args: ['-y', '@rsuite/mcp@latest'] };
const clients = [
  {
    name: 'Cursor',
    icon: LuMousePointer2,
    file: 'mcp.json',
    config: JSON.stringify({ mcpServers: { rsuite: server } }, null, 2)
  },
  {
    name: 'VS Code',
    icon: SiVisualstudiocode,
    file: '.vscode/mcp.json',
    config: JSON.stringify({ servers: { rsuite: { type: 'stdio', ...server } } }, null, 2)
  },
  {
    name: 'Claude Code',
    icon: SiAnthropic,
    file: 'Terminal',
    config: 'claude mcp add rsuite-mcp -- npx -y @rsuite/mcp@latest'
  }
];

function Code({ text }: { text: string }) {
  return (
    <pre dir="ltr" className={styles.code}>
      {text.split('\n').map((line, i, lines) => (
        <span key={i}>
          {line
            .split(
              /('[^']*'|"[^"]*"|#[a-fA-F0-9]{6}|\b\d+px|\b(?:export|import|default|from|return|function|const|true|false)\b)/g
            )
            .map((part, j) =>
              j % 2 === 0 ? (
                part
              ) : (
                <b key={j} data-string={/^['"#0-9]/.test(part)}>
                  {part}
                </b>
              )
            )}
          {i < lines.length - 1 ? '\n' : ''}
        </span>
      ))}
    </pre>
  );
}

function Copy({ text, label }: { text: string; label: string }) {
  const {
    locales: { home }
  } = useApp();
  const { copied, copyToClipboard } = useClipboard();
  const [last, setLast] = useState('');
  const done = copied && last === text;
  return (
    <button
      type="button"
      className={styles.copy}
      title={label}
      aria-label={done ? home.themeCopied : label}
      onClick={() => {
        setLast(text);
        copyToClipboard(text);
      }}
    >
      {done ? <LuCheck /> : <LuCopy />}
      <span role="status">{done ? home.themeCopied : label}</span>
    </button>
  );
}

function Connection({ client, setClient }: { client: number; setClient: (value: number) => void }) {
  const {
    locales: { home }
  } = useApp();
  return (
    <div className={styles.connection} dir="ltr">
      <div className={styles.clients} role="group" aria-label={home.mcpClient}>
        {clients.map(({ name, icon: ClientIcon }, i) => (
          <button
            className={styles.client}
            type="button"
            key={name}
            aria-pressed={client === i}
            onClick={() => setClient(i)}
          >
            <ClientIcon size={20} />
            {name}
          </button>
        ))}
      </div>
      <svg aria-hidden viewBox="0 0 160 200" preserveAspectRatio="none" fill="none">
        {clients.map(({ name }, i) => {
          const y = i * 100;
          const path = `M0 ${y} C80 ${y} 80 100 160 100`;
          return (
            <g key={name}>
              <path d={path} stroke={client === i ? '#82afff' : '#42506a'} />
              {client === i && (
                <path d={path} stroke="white" pathLength="100" strokeDasharray="12 88" />
              )}
            </g>
          );
        })}
      </svg>
      <div className={styles.server}>
        <Logo width={43} height={50} />
        React Suite
      </div>
    </div>
  );
}

interface PrintsProps {
  design: boolean;
  color: string;
  radius: number;
}

function Prints({ design, color, radius }: PrintsProps) {
  const {
    locales: { home }
  } = useApp();
  const [index, setIndex] = useState(0);
  const [saved, setSaved] = useState<boolean[]>([]);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const names = [...home.sessions, home.glacier];
  const move = (by: number) => setIndex(i => (i + by + shots.length) % shots.length);
  const toggle = () =>
    setSaved(previous => {
      const next = previous.slice();
      next[index] = !next[index];
      return next;
    });
  return (
    <div className={styles.gallery}>
      <div
        className={styles.prints}
        dir="ltr"
        onTouchStart={({ touches }) => {
          touch.current =
            touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
        }}
        onTouchEnd={({ changedTouches }) => {
          if (!touch.current) return;
          const dx = changedTouches[0].clientX - touch.current.x;
          const dy = changedTouches[0].clientY - touch.current.y;
          touch.current = null;
          if (Math.abs(dx) > Math.max(40, Math.abs(dy) * 1.5)) move(dx < 0 ? 1 : -1);
        }}
      >
        {[-1, 1, 0].map(offset => {
          const i = (index + offset + shots.length) % shots.length;
          return (
            <div className={styles.print} key={shots[i]} data-offset={offset}>
              {offset !== 0 && (
                <button
                  type="button"
                  className={styles.edge}
                  aria-label={
                    (offset === -1 ? home.previousPhoto : home.nextPhoto) + ' · ' + names[i]
                  }
                  onClick={() => move(offset)}
                />
              )}
              <div className={styles.picture}>
                <Photo tile={shots[i]} />
              </div>
              <div className={styles.caption}>
                <strong aria-hidden={offset !== 0}>{names[i]}</strong>
                {offset === 0 && (
                  <div className={design ? styles.selection : undefined}>
                    <Button
                      className="photoButton"
                      appearance="primary"
                      aria-pressed={!!saved[i]}
                      onClick={toggle}
                      style={
                        {
                          '--rs-btn-primary-bg': color,
                          '--rs-btn-primary-hover-bg': color,
                          '--rs-btn-primary-active-bg': color,
                          '--rs-btn-primary-text': 'white',
                          borderRadius: radius
                        } as React.CSSProperties
                      }
                    >
                      {saved[i] ? '✓ ' + home.savedPhoto : home.savePhoto}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className={styles.stepper} dir="ltr">
        <button
          className={styles.step}
          type="button"
          aria-label={home.previousPhoto}
          onClick={() => move(-1)}
        >
          <LuArrowLeft size={17} />
        </button>
        <span aria-live="polite" aria-atomic="true">
          0{index + 1} <i>/</i> 0{shots.length}
        </span>
        <button
          className={styles.step}
          type="button"
          aria-label={home.nextPhoto}
          onClick={() => move(1)}
        >
          <LuArrowRight size={17} />
        </button>
      </div>
    </div>
  );
}

export default function EcosystemSection() {
  const {
    locales: { home }
  } = useApp();
  const [selected, setSelected] = useState(0);
  const [color, setColor] = useState(colors[0]);
  const [radius, setRadius] = useState(10);
  const [client, setClient] = useState(0);
  const sample = `'use client';

import { useState } from 'react';
import { Button } from 'rsuite';
import 'rsuite/dist/rsuite.css';

export default function SavePhoto() {
  const [saved, setSaved] = useState(false);
  return (
    <Button appearance="primary"
      className="photoButton"
      aria-pressed={saved}
      onClick={() => setSaved(!saved)}>
      {saved ? '✓ ${home.savedPhoto}' : '${home.savePhoto}'}
    </Button>
  );
}`;
  const css = `.photoButton.rs-btn {
  --rs-btn-primary-bg: ${color};
  --rs-btn-primary-hover-bg: ${color};
  --rs-btn-primary-active-bg: ${color};
  --rs-btn-primary-text: white;
  border-radius: ${radius}px;
}`;
  const tools = [
    {
      title: home.ecosystemQuickStart,
      desc: home.ecosystemQuickStartDesc,
      icon: LuTerminal,
      path: '/guide/usage',
      link: home.usageGuide,
      file: 'SavePhoto.tsx',
      fileIcon: SiReact,
      snippet: sample
    },
    {
      title: home.ecosystemDesignResources,
      desc: home.ecosystemDesignResourcesDesc,
      icon: LuFigma,
      path: '/resources/design',
      link: home.designGuide,
      file: 'button.css',
      fileIcon: SiCss3,
      snippet: css
    },
    {
      title: home.ecosystemMcpServer,
      desc: home.ecosystemMcpServerDesc,
      icon: LuCable,
      path: '/guide/mcp-server',
      link: home.mcpGuide,
      file: clients[client].file,
      fileIcon: clients[client].file === 'Terminal' ? LuTerminal : LuFileJson,
      snippet: clients[client].config
    }
  ];
  const tool = tools[selected];
  const FileIcon = tool.fileIcon;
  return (
    <section id="ecosystem" className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.heading}>
          <h2>{home.ecosystemTitle}</h2>
          <div className={styles.choices} role="group" aria-label={home.ecosystemTitle}>
            {tools.map(({ title, desc, icon: Icon }, i) => (
              <button
                type="button"
                key={title}
                className={styles.choice}
                title={desc}
                aria-pressed={i === selected}
                aria-controls="tool-preview"
                onClick={() => setSelected(i)}
              >
                <Icon size="1.2em" />
                {title}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.bench} id="tool-preview">
          <div className={styles.editor}>
            <div className={styles.bar}>
              <span dir="ltr" aria-live="polite">
                <FileIcon />
                {tool.file}
              </span>
              <Copy
                text={tool.snippet}
                label={tool.file === 'Terminal' ? home.copyCommand : home.copyCode}
              />
            </div>
            <div className={styles.body}>
              {selected === 1 && (
                <div className={styles.controls}>
                  <div role="group" aria-label={home.buttonColor}>
                    <span>{home.buttonColor}</span>
                    {colors.map(hex => (
                      <button
                        type="button"
                        key={hex}
                        className={styles.swatch}
                        aria-pressed={hex === color}
                        aria-label={hex}
                        title={hex}
                        style={{ backgroundColor: hex }}
                        onClick={() => setColor(hex)}
                      >
                        {hex === color && <LuCheck />}
                      </button>
                    ))}
                  </div>
                  <label>
                    <span>{home.radius}</span>
                    <input
                      type="range"
                      min="0"
                      max="18"
                      value={radius}
                      aria-label={home.radius}
                      onChange={e => setRadius(Number(e.target.value))}
                    />
                    <output dir="ltr">{radius}px</output>
                  </label>
                </div>
              )}
              {tool.file === 'Terminal' ? (
                <div dir="ltr" className={styles.terminal}>
                  {tool.snippet}
                </div>
              ) : (
                <Code key={tool.file} text={tool.snippet} />
              )}
            </div>
          </div>
          <div className={styles.stage}>
            <div hidden={selected === 2}>
              <Prints design={selected === 1} color={color} radius={radius} />
            </div>
            {selected === 2 && <Connection client={client} setClient={setClient} />}
          </div>
          <div className={styles.footer}>
            {selected === 0 ? (
              <div className={styles.install} dir="ltr">
                <span>$</span> npm install rsuite
                <Copy label={home.copyInstall} text="npm install rsuite" />
              </div>
            ) : (
              <span>{tool.desc}</span>
            )}
            <Link className={styles.more} href={tool.path}>
              {tool.link}
              <LuArrowUpRight size={17} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
