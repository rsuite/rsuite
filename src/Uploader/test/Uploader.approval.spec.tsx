import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Uploader, { type FileType, type UploaderInstance } from '../Uploader';

const deferred = () => {
  let resolve!: (value: boolean) => void;
  const promise = new Promise<boolean>(accept => {
    resolve = accept;
  });
  return { promise, resolve: (value: boolean) => act(async () => resolve(value)) };
};
const createFile = (name = 'alpha', fileKey = name): FileType => ({
  name: `${name}.txt`,
  fileKey,
  blobFile: new File(['test bytes'], `${name}.txt`),
  status: 'inited'
});
type RequestMock = {
  readyState: number;
  open: ReturnType<typeof vi.fn>;
  send: ReturnType<typeof vi.fn>;
  setRequestHeader: ReturnType<typeof vi.fn>;
  abort: ReturnType<typeof vi.fn>;
  upload: { onprogress: null | ((event: ProgressEvent) => void) };
  onload: null | ((event: ProgressEvent) => void);
  onerror: null | ((event: ProgressEvent) => void);
  ontimeout: null | ((event: ProgressEvent) => void);
  status: number;
  responseText: string;
  succeed: () => void;
};
let requests: RequestMock[];

beforeEach(() => {
  requests = [];
  vi.stubGlobal(
    'XMLHttpRequest',
    vi.fn(function () {
      const request: RequestMock = {
        readyState: 1,
        open: vi.fn(),
        send: vi.fn(),
        setRequestHeader: vi.fn(),
        abort: vi.fn(() => {
          request.readyState = 0;
        }),
        upload: { onprogress: null },
        onload: null,
        onerror: null,
        ontimeout: null,
        status: 200,
        responseText: '{}',
        succeed: () => {
          request.readyState = 4;
          request.onload?.(new ProgressEvent('load'));
        }
      };
      requests.push(request);
      return request;
    })
  );
});

afterEach(() => vi.unstubAllGlobals());

const setup = (
  options: {
    autoUpload?: boolean;
    controlled?: boolean;
    file?: FileType;
    strict?: boolean;
    start?: boolean;
    shouldUpload?: (file: FileType) => boolean | Promise<boolean>;
  } = {}
) => {
  const approval = deferred();
  const file = options.file || createFile();
  const shouldUpload = vi.fn(
    options.shouldUpload ||
      ((file: FileType) => (file.fileKey === 'alpha' ? approval.promise : true))
  );
  const ref = React.createRef<UploaderInstance>();
  const onUpload = vi.fn();
  const onSuccess = vi.fn();
  const onProgress = vi.fn();
  const onError = vi.fn();
  const onRemove = vi.fn();
  const onChange = vi.fn();
  const onCompletion = vi.fn();
  const props = {
    ref,
    action: '/upload',
    autoUpload: options.autoUpload ?? false,
    shouldUpload,
    onUpload,
    onSuccess,
    onProgress,
    onError,
    onRemove,
    onChange,
    onCompletion
  };
  const wrap = (child: React.ReactElement) =>
    options.strict ? <React.StrictMode>{child}</React.StrictMode> : child;
  const owner = render(
    wrap(
      <Uploader
        {...props}
        {...(options.controlled ? { fileList: [file] } : { defaultFileList: [file] })}
      />
    )
  );
  const start = () => act(() => ref.current!.start());
  if (options.start !== false) start();
  const remove = () =>
    fireEvent.click(screen.getByRole('button', { name: 'Remove file: alpha.txt' }));
  const setFiles = (files: FileType[]) =>
    owner.rerender(wrap(<Uploader {...props} fileList={files} />));
  const finishRequests = () =>
    act(() => {
      requests.filter(request => request.readyState === 1).forEach(request => request.succeed());
    });
  const expectNoUpload = () => {
    expect(requests).toHaveLength(0);
    expect(onUpload).not.toHaveBeenCalled();
    expect(onProgress).not.toHaveBeenCalled();
    expect(onSuccess).not.toHaveBeenCalled();
    expect(onError).not.toHaveBeenCalled();
  };
  const nextBatch = () => {
    setFiles([createFile('beta')]);
    start();
    finishRequests();
  };
  return {
    approval,
    ref,
    owner,
    shouldUpload,
    onUpload,
    onSuccess,
    onProgress,
    onError,
    onRemove,
    onChange,
    onCompletion,
    start,
    remove,
    setFiles,
    finishRequests,
    expectNoUpload,
    nextBatch
  };
};

describe('Uploader pending shouldUpload approvals', () => {
  it('uploads a controlled iframe file without a status only after async approval', async () => {
    const { container } = render(<iframe title="File source" />);
    const frame = container.querySelector('iframe')!;
    const FrameFile = (frame.contentWindow as typeof window).File;
    const blobFile = new FrameFile(['test bytes'], 'alpha.txt');
    const test = setup({ controlled: true, start: false });
    test.setFiles([
      { fileKey: 'alpha', name: blobFile.name, blobFile },
      { name: 'stored.txt', url: '/stored.txt' },
      { ...createFile('cached'), status: undefined, url: '/cached.txt' },
      { name: 'missing.txt' },
      { ...createFile('finished'), status: 'finished' },
      { ...createFile('uploading'), status: 'uploading' },
      { ...createFile('error'), status: 'error' }
    ]);

    test.start();
    expect(test.shouldUpload.mock.calls.map(([file]) => file.name)).toEqual(['alpha.txt']);
    test.expectNoUpload();

    await test.approval.resolve(true);
    expect(requests).toHaveLength(1);
    expect(requests[0].send).toHaveBeenCalledOnce();
    expect(test.onUpload.mock.calls[0][0].blobFile).toBe(blobFile);
    test.finishRequests();
    expect(test.onCompletion).toHaveBeenCalledExactlyOnceWith(
      [expect.objectContaining({ fileKey: 'alpha', status: 'finished' })],
      []
    );

    test.start();
    expect(test.shouldUpload).toHaveBeenCalledOnce();
    expect(requests).toHaveLength(1);
  });

  it('keeps files without a status out of synchronous batch uploads', () => {
    const test = setup({
      controlled: true,
      file: { blobFile: new File(['test bytes'], 'alpha.txt') },
      shouldUpload: () => true
    });
    test.expectNoUpload();
  });

  it.each(['finished', 'error', 'uploading'] as const)(
    'respects a keyless controlled change from inited to %s and back',
    status => {
      const file = { ...createFile(), fileKey: undefined };
      const test = setup({ controlled: true, file, start: false, shouldUpload: () => true });
      test.setFiles([{ ...file, status, url: status === 'finished' ? '/stored.txt' : undefined }]);
      test.start();
      test.expectNoUpload();
      expect(test.shouldUpload).not.toHaveBeenCalled();

      test.setFiles([{ ...file }]);
      test.start();
      expect(requests).toHaveLength(1);
      test.finishRequests();
    }
  );

  it('keeps an active local request through a controlled reset and ignores stale props after completion', () => {
    const file = { ...createFile(), fileKey: undefined };
    const test = setup({ controlled: true, file, shouldUpload: () => true });
    test.setFiles([{ ...file, status: 'uploading' }]);
    test.setFiles([{ ...file }]);
    test.start();
    expect(requests).toHaveLength(1);
    test.finishRequests();
    test.setFiles([{ ...file }]);
    test.start();
    expect(requests).toHaveLength(1);
    expect(test.onCompletion).toHaveBeenCalledOnce();
  });

  it.each([{ status: 'finished' }, { url: '/stored.txt' }] as const)(
    'discards pending approval when the parent supplies %j',
    async change => {
      const file = { ...createFile(), status: undefined };
      const test = setup({ controlled: true, file });
      test.setFiles([{ ...file, ...change }]);
      await test.approval.resolve(true);
      test.expectNoUpload();
      expect(test.onCompletion).toHaveBeenCalledOnce();
      test.nextBatch();
      expect(test.onCompletion).toHaveBeenCalledTimes(2);
    }
  );

  it('cancels only the removed keyless duplicate when two entries share one blob', async () => {
    const retained = deferred();
    const removed = deferred();
    const file = { ...createFile(), fileKey: undefined, status: undefined };
    const test = setup({
      controlled: true,
      start: false,
      shouldUpload: vi
        .fn()
        .mockReturnValueOnce(retained.promise)
        .mockReturnValueOnce(removed.promise)
    });
    test.setFiles([file, { ...file }]);
    test.start();
    const [first, second] = test.shouldUpload.mock.calls.map(([item]) => item.fileKey);
    expect(first).not.toBe(second);

    test.setFiles([{ ...file }]);
    await removed.resolve(true);
    test.expectNoUpload();
    expect(test.onCompletion).not.toHaveBeenCalled();
    await retained.resolve(true);
    test.finishRequests();
    expect(test.onUpload.mock.calls.map(([item]) => item.fileKey)).toEqual([first]);
    expect(test.onCompletion).toHaveBeenCalledExactlyOnceWith(
      [expect.objectContaining({ fileKey: first })],
      [expect.objectContaining({ fileKey: second })]
    );
  });

  it('keeps manual approvals independent and skips them when auto-uploading a new file', async () => {
    const first = deferred();
    const second = deferred();
    const file = { name: 'alpha.txt', blobFile: new File(['test bytes'], 'alpha.txt') };
    const test = setup({
      autoUpload: true,
      controlled: true,
      file,
      start: false,
      shouldUpload: vi
        .fn()
        .mockReturnValueOnce(first.promise)
        .mockReturnValueOnce(second.promise)
        .mockReturnValue(true)
    });

    test.start();
    test.start();
    test.setFiles([{ ...file }]);
    fireEvent.change(test.owner.container.querySelector('input[type="file"]')!, {
      target: { files: [new File(['test bytes'], 'beta.txt')] }
    });
    expect(test.shouldUpload.mock.calls.map(([file]) => file.name)).toEqual([
      'alpha.txt',
      'alpha.txt',
      'beta.txt'
    ]);
    expect(requests).toHaveLength(1);

    await first.resolve(true);
    test.finishRequests();
    expect(test.onCompletion).not.toHaveBeenCalled();
    test.setFiles([{ ...file }]);
    await second.resolve(true);
    test.finishRequests();
    expect(requests).toHaveLength(3);
    expect(test.onCompletion).toHaveBeenCalledOnce();
    expect(test.onCompletion.mock.calls[0][0].map(file => file.name)).toEqual([
      'beta.txt',
      'alpha.txt',
      'alpha.txt'
    ]);
  });

  it('uploads a retained file after approval and completes its batch', async () => {
    const test = setup();
    await test.approval.resolve(true);
    expect(requests).toHaveLength(1);
    test.finishRequests();
    expect(test.onSuccess).toHaveBeenCalledOnce();
    expect(test.onCompletion).toHaveBeenCalledOnce();
    expect(test.onCompletion.mock.calls[0][0][0]).toMatchObject({
      fileKey: 'alpha',
      status: 'finished'
    });
    expect(test.onCompletion.mock.calls[0][1]).toEqual([]);
  });

  it('settles a false approval without uploading or recording a failed file', async () => {
    const test = setup();
    await test.approval.resolve(false);
    test.expectNoUpload();
    expect(test.onCompletion).toHaveBeenCalledOnce();
    expect(test.onCompletion.mock.calls[0]).toEqual([[], []]);
  });

  it('retains active XHR removal and canceled batch completion', async () => {
    const test = setup();
    await test.approval.resolve(true);
    test.remove();
    expect(requests[0].abort).toHaveBeenCalledOnce();
    expect(test.onSuccess).not.toHaveBeenCalled();
    expect(test.onCompletion).toHaveBeenCalledOnce();
    expect(test.onCompletion.mock.calls[0][1][0]).toMatchObject({ fileKey: 'alpha' });
  });

  it('cancels a removed pending approval without starting a late upload', async () => {
    const test = setup();
    test.remove();
    expect(test.onRemove).toHaveBeenCalledOnce();
    expect(test.onChange.mock.calls[0][0]).toEqual([]);
    await test.approval.resolve(true);
    test.expectNoUpload();
    expect(test.onCompletion).toHaveBeenCalledOnce();
    expect(test.onCompletion.mock.calls[0][1][0]).toMatchObject({ fileKey: 'alpha' });
  });

  it('settles pending approvals removed by the controlled queue', async () => {
    const test = setup({ controlled: true });
    test.setFiles([]);
    expect(screen.queryByRole('button', { name: 'Remove file: alpha.txt' })).toBeNull();
    await test.approval.resolve(true);
    test.expectNoUpload();
    expect(test.onRemove).not.toHaveBeenCalled();
    expect(test.onChange).not.toHaveBeenCalled();
    expect(test.onCompletion).toHaveBeenCalledOnce();
    expect(test.onCompletion.mock.calls[0][1][0]).toMatchObject({ fileKey: 'alpha' });
  });

  it('waits for retained approvals when a controlled batch removes another pending file', async () => {
    const alpha = deferred();
    const beta = deferred();
    const test = setup({
      controlled: true,
      start: false,
      shouldUpload: file => (file.fileKey === 'alpha' ? alpha.promise : beta.promise)
    });
    const retainedFile = createFile('beta');
    test.setFiles([createFile(), retainedFile]);
    test.start();
    test.setFiles([retainedFile]);
    expect(test.onCompletion).not.toHaveBeenCalled();
    await alpha.resolve(true);
    test.expectNoUpload();
    await beta.resolve(true);
    expect(test.onUpload.mock.calls.map(call => call[0].fileKey)).toEqual(['beta']);
    test.finishRequests();
    expect(test.onCompletion).toHaveBeenCalledOnce();
    expect(test.onCompletion.mock.calls[0][0][0]).toMatchObject({
      fileKey: 'beta',
      status: 'finished'
    });
    expect(test.onCompletion.mock.calls[0][1]).toHaveLength(1);
    expect(test.onCompletion.mock.calls[0][1][0]).toMatchObject({ fileKey: 'alpha' });
  });

  it('ignores a late approval after unmount without completion callbacks', async () => {
    const test = setup();
    test.owner.unmount();
    await test.approval.resolve(true);
    test.expectNoUpload();
    expect(test.onCompletion).not.toHaveBeenCalled();
  });

  it('completes a new batch after a removed approval resolves true', async () => {
    const test = setup();
    test.remove();
    await test.approval.resolve(true);
    test.finishRequests();
    test.nextBatch();
    expect(test.onCompletion).toHaveBeenCalledTimes(2);
    expect(test.onCompletion.mock.calls[1][0][0]).toMatchObject({
      fileKey: 'beta',
      status: 'finished'
    });
    expect(test.onUpload.mock.calls.map(call => call[0].fileKey)).toEqual(['beta']);
  });

  it('does not settle a removed false approval twice before a new batch', async () => {
    const test = setup();
    test.remove();
    await test.approval.resolve(false);
    test.expectNoUpload();
    test.nextBatch();
    expect(test.onCompletion).toHaveBeenCalledTimes(2);
    expect(test.onCompletion.mock.calls[1][0][0]).toMatchObject({ fileKey: 'beta' });
  });

  it('cancels every pending start for one file without leaking its batch count', async () => {
    const first = deferred();
    const second = deferred();
    let count = 0;
    const test = setup({
      shouldUpload: file => (file.fileKey === 'alpha' ? [first, second][count++].promise : true)
    });
    test.start();
    test.remove();
    expect(test.onCompletion).toHaveBeenCalledOnce();
    await first.resolve(true);
    await second.resolve(false);
    test.expectNoUpload();
    test.nextBatch();
    expect(test.onCompletion).toHaveBeenCalledTimes(2);
    expect(test.onCompletion.mock.calls[0][1]).toHaveLength(1);
    expect(test.onCompletion.mock.calls[1][0][0]).toMatchObject({ fileKey: 'beta' });
  });

  it('keeps old approval tokens canceled when the queue reuses a fileKey', async () => {
    const oldApproval = deferred();
    const newApproval = deferred();
    const test = setup({
      controlled: true,
      shouldUpload: file => (file.name === 'alpha.txt' ? oldApproval.promise : newApproval.promise)
    });
    test.setFiles([]);
    test.setFiles([createFile('new-alpha', 'alpha')]);
    test.start();
    await oldApproval.resolve(true);
    test.expectNoUpload();
    await newApproval.resolve(true);
    expect(requests).toHaveLength(1);
    expect(test.onUpload.mock.calls[0][0]).toMatchObject({
      fileKey: 'alpha',
      name: 'new-alpha.txt'
    });
    test.finishRequests();
    expect(test.onCompletion).toHaveBeenCalledTimes(2);
    expect(test.onCompletion.mock.calls[1][0][0]).toMatchObject({ name: 'new-alpha.txt' });
  });

  it('approves a live owner after StrictMode cleanup and setup', async () => {
    const test = setup({ strict: true });
    await test.approval.resolve(true);
    expect(requests).toHaveLength(1);
    test.finishRequests();
    expect(test.onCompletion).toHaveBeenCalledOnce();
  });

  it.each([undefined, 0, ''] as const)(
    'keeps a controlled file whose supplied key is %j',
    async fileKey => {
      const approval = deferred();
      const file = { ...createFile('generated'), fileKey };
      const test = setup({ controlled: true, file, shouldUpload: () => approval.promise });
      await approval.resolve(true);
      expect(requests).toHaveLength(1);
      expect(test.onUpload.mock.calls[0][0]).toMatchObject({
        name: file.name,
        blobFile: file.blobFile
      });
      test.finishRequests();
      expect(test.onCompletion).toHaveBeenCalledOnce();
    }
  );

  it('ignores a false approval after StrictMode unmount', async () => {
    const test = setup({ strict: true });
    test.owner.unmount();
    await test.approval.resolve(false);
    test.expectNoUpload();
    expect(test.onCompletion).not.toHaveBeenCalled();
  });

  it('does not upload finished files again when a file is added', async () => {
    const onCompletion = vi.fn();
    const { container } = render(
      <Uploader
        action="/upload"
        multiple
        defaultFileList={[{ name: 'stored.txt', fileKey: 'stored', url: '/stored.txt' }]}
        shouldUpload={() => Promise.resolve(true)}
        onCompletion={onCompletion}
      />
    );
    const addFile = (name: string) =>
      act(async () => {
        fireEvent.change(container.querySelector('input[type="file"]')!, {
          target: { files: [new File(['test bytes'], name)] }
        });
      });

    await addFile('alpha.txt');
    expect(requests).toHaveLength(1);
    act(() => requests[0].succeed());

    await addFile('beta.txt');
    expect(requests).toHaveLength(2);
    act(() => requests[1].succeed());

    expect(onCompletion.mock.calls.map(([completed]) => completed.map(file => file.name))).toEqual([
      ['alpha.txt'],
      ['beta.txt']
    ]);
  });

  it('does not ask for approval again when a file is added while one is pending', async () => {
    const alpha = deferred();
    const shouldUpload = vi.fn((file: FileType) =>
      file.name === 'alpha.txt' ? alpha.promise : Promise.resolve(true)
    );
    const onUpload = vi.fn();
    const onCompletion = vi.fn();
    const { container } = render(
      <Uploader
        action="/upload"
        shouldUpload={shouldUpload}
        onUpload={onUpload}
        onCompletion={onCompletion}
      />
    );
    const addFile = (name: string) =>
      act(async () => {
        fireEvent.change(container.querySelector('input[type="file"]')!, {
          target: { files: [new File(['test bytes'], name)] }
        });
      });

    await addFile('alpha.txt');
    await addFile('beta.txt');
    await alpha.resolve(true);

    expect(shouldUpload.mock.calls.map(([file]) => file.name)).toEqual(['alpha.txt', 'beta.txt']);
    expect(onUpload.mock.calls.map(([file]) => file.name)).toEqual(['beta.txt', 'alpha.txt']);
    expect(requests).toHaveLength(2);

    act(() => requests[0].succeed());
    expect(onCompletion).not.toHaveBeenCalled();
    act(() => requests[1].succeed());

    expect(onCompletion).toHaveBeenCalledOnce();
    expect(onCompletion.mock.calls[0][0].map(file => file.name)).toEqual(['beta.txt', 'alpha.txt']);
    expect(onCompletion.mock.calls[0][1]).toEqual([]);
  });

  it('preserves start(file) as the direct upload path', () => {
    const test = setup({ start: false, shouldUpload: () => false });
    act(() => test.ref.current!.start(createFile('direct')));
    expect(test.shouldUpload).not.toHaveBeenCalled();
    expect(requests).toHaveLength(1);
    test.finishRequests();
    expect(test.onCompletion.mock.calls[0][0][0]).toMatchObject({ fileKey: 'direct' });
  });

  it('does not debit an unstarted removed file from a later batch', () => {
    const test = setup({ start: false });
    test.remove();
    expect(test.onCompletion).not.toHaveBeenCalled();
    test.nextBatch();
    expect(test.onCompletion).toHaveBeenCalledOnce();
    expect(test.onCompletion.mock.calls[0][0][0]).toMatchObject({ fileKey: 'beta' });
  });
});
