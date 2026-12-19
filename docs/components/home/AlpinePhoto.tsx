import React from 'react';
import styles from './AlpinePhoto.module.scss';

export const photographers = ['Mei Lin', 'Luca Rossi', 'Zoe Davis'];

// Tiles 0–3 are landscapes. The second sheet holds a night view and three portraits.
export default function AlpinePhoto({ tile }: { tile: number }) {
  return <span aria-hidden className={styles.photo} data-tile={tile % 4} data-crew={tile >= 4} />;
}
