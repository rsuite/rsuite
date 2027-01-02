import React from 'react';
import UploadFileItem, { formatSize } from '../UploadFileItem';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { testStandardProps } from '@test/cases';

const file = {
  fileKey: 'key',
  name: 'file.txt',
  progress: 0,
  status: 'inited'
} as const;

describe('UploadFileItem', () => {
  testStandardProps(<UploadFileItem file={file} />);
  it('Should output a UploadFileItem', () => {
    render(<UploadFileItem file={file} data-testid="upload-file-row" />);

    expect(screen.getByTestId('upload-file-row')).to.have.class('rs-uploader-file-item');
    expect(screen.getByText('file.txt')).to.exist;
  });

  it('Should render picture-text for layout', () => {
    render(<UploadFileItem listType="picture-text" file={file} data-testid="upload-file-row" />);

    const fileRow = screen.getByTestId('upload-file-row');

    expect(fileRow).to.have.attr('data-type', 'picture-text');
    expect(fileRow.querySelector('.rs-uploader-file-item-panel')).to.exist;
    expect(fileRow.querySelector('.rs-uploader-file-item-progress')).to.exist;
  });

  it('Should render picture for layout', () => {
    render(<UploadFileItem listType="picture" file={file} data-testid="upload-file-row" />);

    const fileRow = screen.getByTestId('upload-file-row');
    expect(fileRow).to.have.attr('data-type', 'picture');
    expect(fileRow.querySelector('.rs-uploader-file-item-panel')).to.not.exist;
    expect(fileRow.querySelector('.rs-uploader-file-item-progress')).to.not.exist;
  });

  it('Should be disabled', () => {
    render(<UploadFileItem file={file} disabled data-testid="upload-file-row" />);
    expect(screen.getByTestId('upload-file-row')).to.have.attr('data-disabled', 'true');
  });

  it('Should call `onCancel` callback', () => {
    const onCancel = vi.fn();
    render(<UploadFileItem file={file} onCancel={onCancel} />);

    userEvent.click(screen.getByRole('button', { name: 'Remove file' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('Should not call `onCancel` callback when `disabled=true`', () => {
    const onCancel = vi.fn();
    render(<UploadFileItem file={file} onCancel={onCancel} disabled />);

    expect(screen.getByRole('button', { hidden: true })).to.have.class(
      'rs-uploader-file-item-btn-remove'
    );

    fireEvent.click(screen.getByRole('button', { hidden: true }));

    expect(onCancel).not.toHaveBeenCalled();
  });

  it('Should not render remove button', () => {
    render(<UploadFileItem file={file} removable={false} />);

    expect(screen.queryByRole('button', { name: 'Remove file' })).not.to.exist;
  });

  it('Should call onPreview callback', () => {
    const onPreview = vi.fn();
    render(<UploadFileItem file={file} onPreview={onPreview} listType="picture-text" />);

    fireEvent.click(screen.getByText('file.txt'));

    expect(onPreview).toHaveBeenCalledTimes(1);
  });

  it('Should not call onPreview callback if `disabled=true`', () => {
    const onPreview = vi.fn();
    render(<UploadFileItem file={file} onPreview={onPreview} listType="picture-text" disabled />);
    fireEvent.click(screen.getByText('file.txt'));

    expect(onPreview).not.toHaveBeenCalled();
  });

  it('Should call onReupload callback', () => {
    const onReupload = vi.fn();
    render(<UploadFileItem file={{ ...file, status: 'error' }} onReupload={onReupload} />);

    fireEvent.click(screen.getByLabelText('Retry'));

    expect(onReupload).toHaveBeenCalledTimes(1);
  });

  it('Should not call onReupload callback', () => {
    const onReupload = vi.fn();
    render(<UploadFileItem file={{ ...file, status: 'error' }} onReupload={onReupload} disabled />);
    fireEvent.click(screen.getByLabelText('Retry'));

    expect(onReupload).not.toHaveBeenCalled();
  });

  it('Should output a custom file name', () => {
    render(
      <UploadFileItem
        file={file}
        className="custom"
        renderFileInfo={file => {
          return (
            <div className="file-info" data-testid="custom-info">
              {file.name}
            </div>
          );
        }}
      />
    );

    expect(screen.getByTestId('custom-info')).to.exist;
  });

  it('Should render an <i> tag, when the file status is uploading', () => {
    const { rerender } = render(<UploadFileItem file={{ ...file, status: 'uploading' }} />);

    expect(screen.getByLabelText('Uploading')).to.exist;

    rerender(<UploadFileItem file={{ ...file, status: 'inited' }} />);

    expect(screen.queryAllByLabelText('Uploading')[0]).to.not.exist;
  });

  it('Should render an <i> tag, when the file status is uploading', () => {
    const file = { blobFile: new File(['foo'], 'foo.txt'), status: 'finished' } as const;
    render(<UploadFileItem file={file} />);

    expect(screen.getByText('3B')).to.have.class('rs-uploader-file-item-size');
  });

  it('Should not render a default thumbnail', () => {
    render(<UploadFileItem file={file} listType="text" />);

    expect(screen.getByLabelText('Preview: file.txt')).to.exist;
  });

  it('Should render a default thumbnail when listType="picture-text" ', () => {
    render(<UploadFileItem file={file} listType="picture-text" />);

    expect(screen.getByLabelText('attachment')).to.exist;
  });

  it('Should render a default thumbnail when listType="picture"', () => {
    render(<UploadFileItem file={file} listType="picture" />);
    expect(screen.getByLabelText('attachment')).to.exist;
  });

  it('Should render a custom thumbnail', () => {
    render(
      <UploadFileItem
        file={file}
        listType="picture-text"
        renderThumbnail={() => {
          return <span>custom-thumbnail</span>;
        }}
      />
    );

    expect(screen.getByText('custom-thumbnail')).to.exist;
  });

  it('Should render a thumbnail previewing the image to upload', async () => {
    const file = {
      name: 'image.png',
      fileKey: 1,
      blobFile: new File(['10'], 'image.png', {
        type: 'image/png'
      })
    };

    render(<UploadFileItem file={file} listType="picture-text" />);

    await waitFor(() => {
      expect(screen.queryAllByLabelText('Preview: image.png')[0]).to.have.property(
        'src',
        'data:image/png;base64,MTA='
      );
    });
  });
});

describe('UploadFileItem - formatSize', () => {
  it('Should be formatted to file size unit', () => {
    expect(formatSize(0)).to.equal('0B');
    expect(formatSize(undefined)).to.equal('0B');
    expect(formatSize(1023)).to.equal('1023B');
    expect(formatSize(1024)).to.equal('1.00KB');
    expect(formatSize(1024 + 1)).to.equal('1.00KB');
    expect(formatSize(1024 * 1024)).to.equal('1.00MB');
    expect(formatSize(1024 * 1024 + 1)).to.equal('1.00MB');
    expect(formatSize(1024 * 1024 * 1024)).to.equal('1.00GB');
    expect(formatSize(1024 * 1024 * 1024 + 1)).to.equal('1.00GB');
    expect(formatSize(1024 * 1024 * 1024 * 1024)).to.equal('1024.00GB');
    expect(formatSize(1024 * 1024 * 1024 * 1024 + 1)).to.equal('1024.00GB');
  });

  it('Should move to the next unit when the rounded value reaches 1024', () => {
    expect(formatSize(1048570)).to.equal('1023.99KB');
    expect(formatSize(1048571)).to.equal('1.00MB');
    expect(formatSize(1048575)).to.equal('1.00MB');
    expect(formatSize(1024 * 1024 * 1024 - 1)).to.equal('1.00GB');
  });
});
