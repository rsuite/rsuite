import React, { useEffect } from 'react';
import HeartIcon from '@rsuite/icons/Heart';
import canUseDOM from 'dom-lib/canUseDOM';
import LanguageButton from './LanguageButton';
import packageJson from '../../../package.json';
import { ButtonToolbar, Tooltip, Whisper, IconButton } from 'rsuite';
import { useApp } from '@/hooks/useApp';
import { MoreActions } from './MoreActions';
import styles from './PageToolbar.module.scss';

interface PageToolbarProps {
  className?: string;
  designHash?: any;
  routerId?: string;
}

function PageToolbar({ className, designHash, routerId }: PageToolbarProps) {
  const { locales } = useApp();

  const [show, setShow] = React.useState(false);

  useEffect(() => {
    setShow(canUseDOM);
  }, []);

  return show ? (
    <ButtonToolbar className={className ?? styles['page-toolbar']}>
      <IconButton
        size="sm"
        aria-label="Open Collective"
        icon={<HeartIcon color="red" />}
        href="https://opencollective.com/rsuite"
        target="_blank"
      />
      <span className={styles.currentVersion}>v{packageJson.version}</span>
      <Whisper
        placement="autoVertical"
        speaker={<Tooltip>{locales?.common?.changeLanguage}</Tooltip>}
      >
        <LanguageButton />
      </Whisper>

      <MoreActions designHash={designHash} routerId={routerId} />
    </ButtonToolbar>
  ) : null;
}

export default PageToolbar;
