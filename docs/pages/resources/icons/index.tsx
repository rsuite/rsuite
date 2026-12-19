/* eslint-disable @typescript-eslint/no-require-imports */
import React from 'react';
import { Row, Col } from 'rsuite';
import { MarkdownRenderer } from 'react-code-view';
import { useApp } from '@/hooks/useApp';
import IconList from '@/components/resources/icons/IconList';
import DefaultPage from '@/components/layout/Page';

export default function Page() {
  const { localePath } = useApp();

  const footer =
    localePath === '/zh-CN' ? require('./zh-CN/footer.md') : require('./en-US/footer.md');
  return (
    <DefaultPage>
      <IconList />
      <Row>
        <Col span={24}>
          <MarkdownRenderer>{footer.default}</MarkdownRenderer>
        </Col>
      </Row>
    </DefaultPage>
  );
}
