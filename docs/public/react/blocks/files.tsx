import { useState } from 'react';
import { Box, Button, EmptyState, IconButton, Modal, SegmentedControl, Stack } from 'rsuite';
import { LuStar } from 'react-icons/lu';
import { type BlockProps, language, BlockHeader, Block } from './kit';

export default function Files({ zh }: BlockProps = {}) {
  const t = language(zh);
  const [stars, set] = useState([0, 4]);
  const [only, filter] = useState(false);
  const [opened, view] = useState<number | null>(null);
  const works = ['Aurora', 'Dune', 'Orbit', 'Tide', 'Bloom', 'Mono'];
  const designs = [
    'repeating-radial-gradient(ellipse at 80% 130%,#dcd4ff 0%,#7f66ee 16%,#362b84 23%)',
    'linear-gradient(135deg,#fe7249,#ffce8a 49%,#d04b26 50%,#fe975a)',
    'radial-gradient(circle at 62% 45%,#041d29 15%,#55dcd0 16%,#0f8b9d 36%,#041d29 37%)',
    'repeating-linear-gradient(105deg,#17376a,#3896ff 8%,#a1d9ff 16%)',
    'radial-gradient(ellipse at 28% 75%,#ffc08c,#ff6585 45%,#7e2992)',
    'repeating-radial-gradient(circle at 25% 20%,#161920 0 9%,#eceef4 10% 11%)'
  ];
  const art = (i: number) => (
    <div
      style={{
        background: designs[i],
        aspectRatio: '2.1',
        borderRadius: 10,
        display: 'grid',
        placeItems: 'center',
        color: 'white',
        textShadow: '0 2px 12px #1118',
        font: 'italic 600 24px Georgia'
      }}
    >
      {works[i]}
    </div>
  );
  return (
    <Block>
      <BlockHeader
        title={t('Brand assets', '品牌素材')}
        sub={t('Studio / Campaigns', '工作室 / 营销活动')}
      >
        <SegmentedControl
          size="sm"
          aria-label={t('Asset filter', '素材筛选')}
          value={Number(only)}
          onChange={value => filter(value === 1)}
          data={[t('All assets', '全部'), t('Starred', '收藏')].map((label, value) => ({
            label,
            value
          }))}
        />
      </BlockHeader>
      <Box
        display="grid"
        gap={16}
        style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(max(120px, 30%), 1fr))' }}
      >
        {works.map(
          (name, i) =>
            (!only || stars.includes(i)) && (
              <Stack direction="column" align="stretch" minw={0} key={name} style={{ gap: 6 }}>
                <Button
                  appearance="subtle"
                  block
                  style={{ display: 'block', padding: 0, height: 'auto' }}
                  onClick={() => view(i)}
                >
                  {art(i)}
                </Button>
                <Stack wrap align="center" justify="space-between" spacing={4}>
                  <b>{name}.svg</b>
                  <IconButton
                    size="sm"
                    icon={
                      <LuStar size={17} fill={stars.includes(i) ? 'var(--accent-line)' : 'none'} />
                    }
                    appearance="subtle"
                    aria-label={t('Star ', '收藏 ') + name}
                    aria-pressed={stars.includes(i)}
                    onClick={() =>
                      set(stars.includes(i) ? stars.filter(k => k !== i) : [...stars, i])
                    }
                  />
                </Stack>
              </Stack>
            )
        )}
      </Box>
      {only && !stars.length && (
        <EmptyState
          size="sm"
          title={t('No starred assets', '暂无收藏')}
          description={t('Star an asset to keep it here.', '收藏的素材会显示在这里。')}
        />
      )}
      <Modal open={opened !== null} onClose={() => view(null)}>
        <Modal.Header>
          <Modal.Title>{works[opened ?? 0]}.svg</Modal.Title>
        </Modal.Header>
        <Modal.Body>{art(opened ?? 0)}</Modal.Body>
      </Modal>
    </Block>
  );
}
