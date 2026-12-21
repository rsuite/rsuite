import React from 'react';
import classNames from 'classnames';

interface LogoProps extends React.HTMLAttributes<HTMLDivElement> {
  width?: number;
  height?: number;
  traceClassName?: string;
}

export default function Logo({ width, height, className = '', style, traceClassName }: LogoProps) {
  const id = React.useId();
  const styles = {
    ...style,
    width,
    height,
    display: 'inline-block'
  };
  return (
    <div style={styles} className={classNames('rsuite-logo', className)}>
      <svg
        viewBox="0 0 120 138"
        version="1.1"
        xmlns="http://www.w3.org/2000/svg"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMin slice"
      >
        <title>React Suite</title>
        <defs>
          <linearGradient
            x1="71.5906675%"
            y1="12.5658792%"
            x2="45.577567%"
            y2="114.749969%"
            id={`${id}-gradient-1`}
          >
            <stop stopColor="#6594ED" offset="0%" />
            <stop stopColor="#316BD9" offset="100%" />
          </linearGradient>
          <linearGradient
            x1="67.6269531%"
            y1="0%"
            x2="50%"
            y2="78.0639648%"
            id={`${id}-gradient-2`}
          >
            <stop stopColor="#EC5060" offset="0%" />
            <stop stopColor="#EA7480" offset="100%" />
          </linearGradient>
          <linearGradient
            x1="67.6269531%"
            y1="0%"
            x2="50%"
            y2="79.2449951%"
            id={`${id}-gradient-3`}
          >
            <stop stopColor="#EC5060" offset="0%" />
            <stop stopColor="#EA7480" offset="100%" />
          </linearGradient>
        </defs>
        <g opacity={traceClassName ? 0.38 : undefined}>
          <g
            id={id}
            transform="translate(3 6)"
            fill="none"
            strokeWidth="12"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline
              className="polyline-axis"
              stroke={`url(#${id}-gradient-1)`}
              pathLength={100}
              points="111 31 57 0 19 22 95 104 57 126 3 95"
            />
            <polyline
              className="polyline-limb"
              stroke={`url(#${id}-gradient-2)`}
              pathLength={100}
              transform="translate(22.000000, 63.000000) scale(-1, -1) translate(-22.000000, -63.000000) "
              points="41 31 3 54 41 95 41 52"
            />
            <polyline
              className="polyline-limb"
              stroke={`url(#${id}-gradient-3)`}
              pathLength={100}
              points="111 31 73 54 111 95 111 52"
            />
            <circle className="circle" fill="#6594ED" cx="3" cy="95" r="3" />
            <circle fill="#6594ED" cx="111" cy="31" r="3" />
          </g>
        </g>
        {traceClassName && <use href={`#${id}`} className={traceClassName} />}
      </svg>
    </div>
  );
}
