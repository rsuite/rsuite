import { useId, useState } from 'react';
import { Box, Button, Form, Heading, Message, Schema, Stack } from 'rsuite';
import { LuLayers, LuCheck, LuArrowRight } from 'react-icons/lu';
import { type BlockProps, language, BlockHeader, Block } from './kit';

export default function RegistrationForm({ zh }: BlockProps = {}) {
  const t = language(zh);
  const [busy, set] = useState(false);
  const [error, report] = useState('');
  const [name, done] = useState('');
  const id = useId();
  const model = Schema.Model({
    name: Schema.Types.StringType()
      .isRequired(t('Enter your name', '请输入姓名'))
      .pattern(/\S/, t('Enter your name', '请输入姓名')),
    email: Schema.Types.StringType()
      .isRequired(t('Enter your email', '请输入邮箱'))
      .isEmail(t('Invalid email', '邮箱格式不正确'))
  });
  return (
    <Block
      css={`
        .rb-brand {
          background: radial-gradient(
              ellipse at 75% 15%,
              color-mix(in srgb, var(--accent) 65%, black),
              transparent 70%
            ),
            color-mix(in srgb, var(--accent) 32%, black);
          color: white;
          isolation: isolate;
          position: relative;
          overflow: hidden;
          border-radius: 14px;
          padding: 26px;
          min-height: 380px;
        }
        .rb-brand:after {
          content: '';
          position: absolute;
          inset: 20% -100% -80% -80%;
          background: repeating-radial-gradient(ellipse at center, #fff0 0 8px, #ffffff30 9px 10px);
          transform: rotate(-28deg);
          z-index: -1;
        }
        .rb .rb-brand h2 {
          color: white;
          font-size: clamp(25px, 4.4cqi, 46px);
          line-height: 1.18;
          text-wrap: balance;
          max-width: 12ch;
          margin-top: 42px;
        }
        .rb .rb-join {
          padding: 16px;
        }
        @container (max-width:610px) {
          .rb .rb-brand {
            min-height: 130px;
            padding: 18px;
          }
          .rb .rb-brand h2 {
            margin-top: 14px;
            max-width: none;
          }
          .rb .rb-join {
            padding: 0;
          }
        }
      `}
    >
      <Box className="rb-grid" style={{ alignItems: 'center' }}>
        <div className="rb-brand">
          <Stack wrap align="center" spacing={10}>
            <LuLayers size={27} /> <span style={{ fontWeight: 650, fontSize: 19 }}>Forma</span>
          </Stack>
          <Heading level={2}>{t('Make room for good work.', '好创意，从这里开始。')}</Heading>
        </div>
        <Stack direction="column" align="stretch" minw={0} spacing={12} className="rb-join">
          {name ? (
            <>
              <LuCheck size={36} color="var(--success-line)" />
              <Heading level={2} role="status">
                {t('Welcome, ', '欢迎，')}
                {name}
              </Heading>
              <Button onClick={() => done('')}>{t('Start over', '重新注册')}</Button>
            </>
          ) : (
            <>
              <BlockHeader
                title={t('Create an account', '创建账号')}
                sub={t('Join the Forma design workspace.', '加入 Forma 设计工作区。')}
              />
              <Form
                fluid
                model={model}
                checkTrigger="none"
                onChange={() => report('')}
                onSubmit={async values => {
                  if (!values || busy) return;
                  set(true);
                  report('');
                  await new Promise(resolve => setTimeout(resolve, 580));
                  if (values.email.toLowerCase() === 'taken@example.com')
                    report(t('That email is already in use.', '该邮箱已被占用。'));
                  else done(values.name.trim());
                  set(false);
                }}
              >
                {['name', 'email'].map((key, i) => (
                  <Form.Group key={key} controlId={id + key}>
                    <Form.Label>{i ? t('Email', '邮箱') : t('Full name', '姓名')}</Form.Label>
                    <Form.Control
                      name={key}
                      autoComplete="off"
                      disabled={busy}
                      placeholder={i ? 'you@example.com' : t('Your name', '你的姓名')}
                      errorPlacement="static"
                    />
                  </Form.Group>
                ))}
                {error && (
                  <Message type="error" showIcon role="alert">
                    {error}
                  </Message>
                )}
                <Button type="submit" appearance="primary" block disabled={busy} loading={busy}>
                  {t('Create account', '创建账号')} <LuArrowRight />
                </Button>
              </Form>
            </>
          )}
        </Stack>
      </Box>
    </Block>
  );
}
