import React from 'react';
import { Button, ButtonGroup, Menu, Popover, IconButton, Whisper } from 'rsuite';
import Link from '@/components/Link';
import { FaMarkdown, FaCheck } from 'react-icons/fa';
import ArrowDownIcon from '@rsuite/icons/ArrowDown';
import { SiOpenai, SiAnthropic } from 'react-icons/si';
import { BsFiletypeTxt } from 'react-icons/bs';
import copy from 'copy-to-clipboard';
import { useApp } from '@/hooks/useApp';
import styles from './CopyMarkdownButton.module.scss';

interface CopyMarkdownButtonProps {
  category: string;
  pageName: string;
}

export default function CopyMarkdownButton({ category, pageName }: CopyMarkdownButtonProps) {
  const {
    locales: { docs }
  } = useApp();
  const [status, setStatus] = React.useState<'copyPage' | 'copied' | 'copyError'>('copyPage');
  React.useEffect(() => {
    if (status === 'copyPage') return;
    const timer = setTimeout(() => setStatus('copyPage'), 2000);
    return () => clearTimeout(timer);
  }, [status]);

  if (!category || !pageName) return null;

  const handleCopyMarkdown = async () => {
    try {
      const response = await fetch(`/page-md/${category}/${pageName}.md`);
      if (!response.ok) {
        throw new Error('Failed to fetch markdown');
      }

      const markdown = await response.text();
      setStatus(copy(markdown) ? 'copied' : 'copyError');
    } catch {
      setStatus('copyError');
    }
  };

  const renderMenu = ({ onClose, left, top, className }: any, ref: any) => {
    const handleSelect = () => {
      onClose?.();
    };

    const mdUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/page-md/${category}/${pageName}.md`
        : '';
    const prompt = `I’m looking at this rsuite documentation: ${mdUrl}\nHelp me understand how to use it. Be ready to explain concepts, give examples, or help debug based on it.`;
    const encodedPrompt = encodeURIComponent(prompt);

    return (
      <Popover ref={ref} className={className} style={{ left, top }} full>
        <Menu onSelect={handleSelect}>
          <Menu.Item
            eventKey="view"
            icon={<FaMarkdown />}
            as="a"
            href={`/page-md/${category}/${pageName}.md`}
            target="_blank"
          >
            View as Markdown
          </Menu.Item>
          <Menu.Separator />
          <Menu.Item
            eventKey="chatgpt"
            icon={<SiOpenai />}
            as="a"
            href={`https://chatgpt.com/?q=${encodedPrompt}`}
            target="_blank"
          >
            Open in ChatGPT
          </Menu.Item>
          <Menu.Item
            eventKey="claude"
            icon={<SiAnthropic />}
            as="a"
            href={`https://claude.ai/new?q=${encodedPrompt}`}
            target="_blank"
          >
            Open in Claude
          </Menu.Item>
          <Menu.Separator />
          <Menu.Item eventKey="mcp" icon={<SiOpenai />} as={Link} href={`/guide/mcp-server`}>
            Use MCP Server
          </Menu.Item>
          <Menu.Item eventKey="llm" icon={<BsFiletypeTxt />} as={Link} href="/guide/llms">
            Use LLMs.txt
          </Menu.Item>
        </Menu>
      </Popover>
    );
  };

  return (
    <div className={styles['copy-markdown-button']}>
      <ButtonGroup>
        <Button
          size="sm"
          aria-live="polite"
          startIcon={status === 'copied' ? <FaCheck /> : <FaMarkdown />}
          onClick={handleCopyMarkdown}
        >
          {docs[status]}
        </Button>
        <Whisper placement="bottomEnd" trigger="click" speaker={renderMenu}>
          <IconButton aria-label={docs.pageActions} size="sm" icon={<ArrowDownIcon />} />
        </Whisper>
      </ButtonGroup>
    </div>
  );
}
