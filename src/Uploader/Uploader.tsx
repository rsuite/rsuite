import React, {
  useCallback,
  useRef,
  useImperativeHandle,
  useReducer,
  useEffect,
  useMemo
} from 'react';
import find from 'lodash/find';
import FileItem from './UploadFileItem';
import Plaintext from '@/internals/Plaintext';
import ajaxUpload, { type ErrorStatus } from './utils/ajaxUpload';
import UploadTrigger, { UploadTriggerInstance, UploadTriggerProps } from './UploadTrigger';
import Box, { BaseBoxProps } from '@/internals/Box';
import { forwardRef, guid } from '@/internals/utils';
import { useStyles, useCustom, useWillUnmount, useEventCallback } from '@/internals/hooks';
import usePendingUploadApprovals, { type PendingUploadApproval } from './usePendingUploadApprovals';
import useFileActionFocus from './useFileActionFocus';
import useUploadRequests from './useUploadRequests';
import type { UploaderLocale } from '../locales';

export interface FileType {
  /** File Name */
  name?: string;

  /** File unique identifier */
  fileKey?: number | string;

  /** https://developer.mozilla.org/zh-CN/docs/Web/API/File */
  blobFile?: File;

  /** File upload status */
  status?: 'inited' | 'uploading' | 'error' | 'finished';

  /** File upload status */
  progress?: number;

  /** The url of the file can be previewed. */
  url?: string;
}

export interface UploaderInstance {
  root: HTMLElement;
  start: (file?: FileType) => void;
}

export interface UploaderProps
  extends BaseBoxProps,
    Omit<UploadTriggerProps, 'onChange' | 'onError' | 'onProgress'> {
  /**
   * Custom ref for Uploader
   */
  ref?: React.Ref<UploaderInstance | undefined>;

  /** Uploading URL */
  action: string;

  /** File types that can be accepted. See input accept Attribute */
  accept?: string;

  /** Automatically upload files after selecting them */
  autoUpload?: boolean;

  /** Primary content */
  children?: React.ReactElement;

  /** List of uploaded files */
  defaultFileList?: FileType[];

  /** List of uploaded files （Controlled） */
  fileList?: FileType[];

  /** Upload the parameters with */
  data?: any;

  /** Allow multiple file uploads */
  multiple?: boolean;

  /** Disabled upload button */
  disabled?: boolean;

  /** Disabled file item */
  disabledFileItem?: boolean;

  /**
   * If 'true', disable using a multipart form for file upload and instead stream the file.
   * Some APIs (e.g. Amazon S3) may expect the file to be streamed rather than sent via a form. Defaults to false.
   **/
  disableMultipart?: boolean;

  /** Render the control as plain text */
  plaintext?: boolean;

  /** Make the control readonly */
  readOnly?: boolean;

  /** Upload the parameter name of the corresponding file */
  name?: string;

  /** Set upload timeout */
  timeout?: number;

  /** Whether to carry cookies when uploading requests */
  withCredentials?: boolean;

  /** Set Upload request Header */
  headers?: any;

  /** Upload list Style */
  listType?: 'text' | 'picture-text' | 'picture';

  /** Max file size limit of the preview file */
  maxPreviewFileSize?: number;

  /** You can use a custom element for this component */
  toggleAs?: React.ElementType;

  /** Removable list file  */
  removable?: boolean;

  /** File list can be rendered */
  fileListVisible?: boolean;

  /** Supported Drag and drop upload **/
  draggable?: boolean;

  /** Custom locale */
  locale?: UploaderLocale;

  /** The http method of upload request	*/
  method?: string;

  /** Allow the queue to be updated. After you select a file, update the checksum function before the upload file queue, and return false to not update */
  shouldQueueUpdate?: (
    fileList: FileType[],
    newFile: FileType[] | FileType
  ) => boolean | Promise<boolean>;

  /** Allow uploading of files. Return false or reject the promise to skip uploading. */
  shouldUpload?: (file: FileType) => boolean | Promise<boolean>;

  /** callback function that the upload queue has changed */
  onChange?: (fileList: FileType[], event: React.ChangeEvent | React.MouseEvent) => void;

  /** The callback function that starts the upload file */
  onUpload?: (file: FileType, uploadData: any, xhr: XMLHttpRequest) => void;

  /** In the file list, for uploading failed files, click the callback function to upload */
  onReupload?: (file: FileType) => void;

  /** In the file list, click the callback function for the uploaded file */
  onPreview?: (file: FileType, event: React.SyntheticEvent) => void;

  /** Upload callback function with error */
  onError?: (
    status: ErrorStatus,
    file: FileType,
    event: ProgressEvent,
    xhr: XMLHttpRequest
  ) => void;

  /** callback function after successful upload */
  onSuccess?: (response: any, file: FileType, event: ProgressEvent, xhr: XMLHttpRequest) => void;

  /** Callback functions that upload progress change */
  onProgress?: (percent: number, file: FileType, event: ProgressEvent, xhr: XMLHttpRequest) => void;

  /** In the file list, click the callback function to delete a file */
  onRemove?: (file: FileType) => void;

  /** Callback function called when all files in the current upload batch have finished (succeeded or failed) */
  onCompletion?: (completedFiles: FileType[], failedFiles: FileType[]) => void;

  /** Custom render file information */
  renderFileInfo?: (file: FileType, fileElement: React.ReactNode) => React.ReactNode;

  /** Custom render thumbnail */
  renderThumbnail?: (file: FileType, thumbnail: React.ReactNode) => React.ReactNode;
}

// Define several states of the file during the upload process.
export type FileStatusType = 'inited' | 'uploading' | 'error' | 'finished';

export interface FileProgressType {
  status?: FileStatusType;
  progress?: number;
}

const getFiles = (
  event: React.ChangeEvent<HTMLInputElement> | React.DragEvent<HTMLInputElement>
) => {
  if (typeof event?.['dataTransfer'] === 'object') {
    return event?.['dataTransfer']?.files;
  }
  if (event.target) {
    return event.target['files'];
  }
  return [];
};

const createFile = (file: FileType) => {
  const { fileKey } = file;
  return {
    ...file,
    fileKey: fileKey ?? guid(),
    progress: 0
  };
};

const canRequestUpload = ({ status, blobFile, url }: FileType) =>
  status === 'inited' || (status === undefined && !url && blobFile != null);

// Assign each generated key once, reserving explicit keys even when they appear later.
// Approvals and the rendered queue must agree on which duplicate was retained.
function assignFileKeys(files: FileType[], queued: FileType[]) {
  const claimed = new Set(files.map(file => file.fileKey));
  return files.map(file => {
    if (file.fileKey != null) return file;

    const previous =
      file.blobFile &&
      queued.find(
        item =>
          item.blobFile === file.blobFile && item.name === file.name && !claimed.has(item.fileKey)
      );
    const fileKey = previous?.fileKey ?? guid();
    claimed.add(fileKey);
    return { ...file, fileKey };
  });
}

type ActionType =
  | { type: 'push'; files: FileType[] }
  | { type: 'remove'; fileKey: string | number }
  | { type: 'updateFile'; file: FileType }
  | { type: 'init'; files: FileType[]; reset: Set<FileType['fileKey']> };

function fileListReducer(files: FileType[], action: ActionType) {
  switch (action.type) {
    // Add one or more files
    case 'push':
      return [...files, ...action.files];

    // Remove a file by `fileKey`
    case 'remove':
      return files.filter(f => f.fileKey !== action.fileKey);

    // Update a file
    case 'updateFile':
      return files.map(file => {
        if (file.fileKey !== action.file.fileKey || file.blobFile !== action.file.blobFile) {
          return file;
        }
        // A transfer updates its own state, not newer controlled file metadata.
        return { ...file, status: action.file.status, progress: action.file.progress };
      });

    // Initialization file list
    case 'init':
      return action.files.map(file => {
        const previous = files.find(
          item => item.fileKey === file.fileKey && item.blobFile === file.blobFile
        );
        if (!previous || action.reset.has(file.fileKey)) return createFile(file);
        return { ...file, status: previous.status ?? file.status, progress: previous.progress };
      });
    default:
      throw new Error();
  }
}

const useFileList = (
  defaultFileList: FileType[] = []
): [React.MutableRefObject<FileType[]>, (action: ActionType, callback?) => void] => {
  const fileListRef = useRef<FileType[]>(defaultFileList.map(createFile));
  const fileListUpdateCallback = useRef<((v: FileType[]) => void) | null>(null);

  const [fileList, dispatch] = useReducer(fileListReducer, fileListRef.current);
  fileListRef.current = fileList;

  useEffect(() => {
    fileListUpdateCallback.current?.(fileList);
    fileListUpdateCallback.current = null;
  }, [fileList]);

  useWillUnmount(() => {
    fileListUpdateCallback.current = null;
  });

  const dispatchCallback = useCallback((action: ActionType, callback) => {
    dispatch(action);
    fileListUpdateCallback.current = callback;
  }, []);

  return [fileListRef, dispatchCallback];
};

/**
 * The `Uploader` component is used to upload files.
 *
 * @see https://rsuitejs.com/components/uploader
 */
const Uploader = forwardRef<'div', UploaderProps>((props, ref) => {
  const { propsWithDefaults } = useCustom('Uploader', props);

  const {
    as,
    classPrefix = 'uploader',
    className,
    listType = 'text',
    defaultFileList,
    fileList: fileListProp,
    fileListVisible = true,
    locale,
    style,
    draggable,
    name = 'file',
    multiple = false,
    disabled = false,
    readOnly,
    plaintext,
    accept,
    children,
    toggleAs,
    removable = true,
    disabledFileItem,
    maxPreviewFileSize,
    method = 'POST',
    autoUpload = true,
    action,
    headers,
    withCredentials = false,
    disableMultipart,
    timeout = 0,
    data = {},
    onRemove,
    onUpload,
    shouldUpload,
    shouldQueueUpdate,
    renderFileInfo,
    renderThumbnail,
    onPreview,
    onChange,
    onSuccess,
    onError,
    onProgress,
    onReupload,
    onCompletion,
    ...rest
  } = propsWithDefaults;

  const { merge, withPrefix, prefix } = useStyles(classPrefix);
  const classes = merge(className, withPrefix());

  const rootRef = useRef<HTMLDivElement>(null);
  const trigger = useRef<UploadTriggerInstance>(null);

  const uploadingCount = useRef(0);
  const uploadResults = useRef<{ completed: FileType[]; failed: FileType[] }>({
    completed: [],
    failed: []
  });
  const {
    registerRequest,
    finishRequest,
    isActiveRequest,
    isUploaderActive,
    cancelRequests,
    hasRequest
  } = useUploadRequests(count => {
    uploadingCount.current -= count;
  });

  const [fileList, dispatch] = useFileList(fileListProp || defaultFileList);
  const { registerFile, requestFocus, completeFocusRequest } = useFileActionFocus({
    rootRef,
    triggerRef: trigger,
    triggerAvailable: !disabled && !readOnly,
    files: fileList.current
  });

  const completeUploadBatch = useCallback(() => {
    if (uploadingCount.current === 0) {
      const { completed, failed } = uploadResults.current;
      uploadResults.current = { completed: [], failed: [] };
      onCompletion?.(completed, failed);
    }
  }, [onCompletion]);

  const { createApproval, consumeApproval, hasApproval, cancelApprovals, isMounted } =
    usePendingUploadApprovals(count => {
      uploadingCount.current -= count;
    });

  const controlledFiles = useMemo(
    () =>
      fileListProp === undefined ? undefined : assignFileKeys(fileListProp ?? [], fileList.current),
    [fileListProp, fileList]
  );
  const previousStatuses = useRef(new Map<FileType['fileKey'], FileType['status']>());

  const isFileQueued = useEventCallback((file: FileType) => {
    if (!controlledFiles) {
      return fileList.current.some(queued => queued.fileKey === file.fileKey);
    }

    // Another start can have changed the local transfer state while approval was pending.
    return controlledFiles.some(
      queued =>
        queued.fileKey === file.fileKey &&
        queued.blobFile === file.blobFile &&
        canRequestUpload(queued)
    );
  });

  const cancelStaleApprovals = useEventCallback(() => {
    const canceledFiles = cancelApprovals(file => !isFileQueued(file));
    if (canceledFiles.length) {
      uploadResults.current.failed.push(...canceledFiles);
      completeUploadBatch();
    }
  });

  useEffect(() => {
    const previous = previousStatuses.current;
    previousStatuses.current = new Map(
      controlledFiles?.map(file => [file.fileKey, file.status] as const)
    );
    if (controlledFiles) {
      cancelStaleApprovals();
      // Stale props must not restart a local transfer or undo its completion.
      const reset = new Set<FileType['fileKey']>();
      controlledFiles.forEach(file => {
        const changed = previous.has(file.fileKey) && previous.get(file.fileKey) !== file.status;
        if (changed && !hasRequest(file)) reset.add(file.fileKey);
      });
      dispatch({ type: 'init', files: controlledFiles, reset });
    }
  }, [cancelStaleApprovals, controlledFiles, dispatch, hasRequest]);

  const updateFileStatus = useCallback(
    (nextFile: FileType) => {
      dispatch({ type: 'updateFile', file: nextFile });
    },
    [dispatch]
  );

  /**
   * Clear the value in input.
   */
  const cleanInputValue = useCallback(() => {
    trigger.current?.clearInput();
  }, []);

  /**
   * Callback for successful file upload.
   * @param file
   * @param response
   * @param event
   * @param xhr
   */
  const handleAjaxUploadSuccess = useCallback(
    (file: FileType, response: any, event: ProgressEvent, xhr: XMLHttpRequest) => {
      if (!finishRequest(xhr)) return;
      const nextFile: FileType = {
        ...file,
        status: 'finished',
        progress: 100
      };
      updateFileStatus(nextFile);
      try {
        onSuccess?.(response, nextFile, event, xhr);
      } finally {
        uploadingCount.current--;
        uploadResults.current.completed.push(nextFile);
        completeUploadBatch();
      }
    },
    [completeUploadBatch, finishRequest, onSuccess, updateFileStatus]
  );

  /**
   * Callback for file upload error.
   * @param file
   * @param status
   * @param event
   * @param xhr
   */
  const handleAjaxUploadError = useCallback(
    (file: FileType, status: ErrorStatus, event: ProgressEvent, xhr: XMLHttpRequest) => {
      if (!finishRequest(xhr)) return;
      const nextFile: FileType = {
        ...file,
        status: 'error'
      };
      updateFileStatus(nextFile);
      try {
        onError?.(status, nextFile, event, xhr);
      } finally {
        uploadingCount.current--;
        uploadResults.current.failed.push(nextFile);
        completeUploadBatch();
      }
    },
    [completeUploadBatch, finishRequest, onError, updateFileStatus]
  );

  const handleAjaxUploadAbort = useCallback(
    (file: FileType, _event: ProgressEvent, xhr: XMLHttpRequest) => {
      if (!finishRequest(xhr)) return;
      const nextFile: FileType = { ...file, status: 'error' };
      updateFileStatus(nextFile);
      uploadingCount.current--;
      uploadResults.current.failed.push(nextFile);
      completeUploadBatch();
    },
    [completeUploadBatch, finishRequest, updateFileStatus]
  );

  /**
   * Callback for file upload progress update.
   * @param file
   * @param percent
   * @param event
   * @param xhr
   */
  const handleAjaxUploadProgress = useCallback(
    (file: FileType, percent: number, event: ProgressEvent, xhr: XMLHttpRequest) => {
      if (!isActiveRequest(xhr)) return;
      const nextFile: FileType = {
        ...file,
        status: 'uploading',
        progress: percent
      };

      updateFileStatus(nextFile);
      onProgress?.(percent, nextFile, event, xhr);
    },
    [isActiveRequest, onProgress, updateFileStatus]
  );

  /**
   * Upload a single file.
   * @param file
   */
  const handleUploadFile = useEventCallback((file: FileType) => {
    if (!isUploaderActive()) {
      uploadingCount.current--;
      return;
    }
    let request: ReturnType<typeof ajaxUpload>;
    try {
      request = ajaxUpload({
        name,
        timeout,
        headers,
        data,
        method,
        withCredentials,
        disableMultipart,
        file: file.blobFile as File,
        url: action,
        onError: handleAjaxUploadError.bind(null, file),
        onAbort: handleAjaxUploadAbort.bind(null, file),
        onSuccess: handleAjaxUploadSuccess.bind(null, file),
        onProgress: handleAjaxUploadProgress.bind(null, file)
      });
    } catch (error) {
      uploadingCount.current--;
      throw error;
    }
    const { xhr, data: uploadData } = request;

    registerRequest(xhr, file);
    updateFileStatus({ ...file, status: 'uploading' });

    onUpload?.(file, uploadData, xhr);
  });

  const handleUploadApproval = useEventCallback(
    (pending: PendingUploadApproval, approved: boolean) => {
      // Each start owns its own approval, even when several starts refer to the same file.
      if (!consumeApproval(pending)) return;

      if (!isMounted() || !rootRef.current) {
        uploadingCount.current--;
        return;
      }

      if (!isFileQueued(pending.file)) {
        uploadingCount.current--;
        uploadResults.current.failed.push(pending.file);
        completeUploadBatch();
      } else if (approved) {
        handleUploadFile(pending.file);
      } else {
        uploadingCount.current--;
        completeUploadBatch();
      }
    }
  );

  const handleAjaxUpload = useEventCallback((skipPendingApprovals = false) => {
    fileList.current.forEach(file => {
      if (!isUploaderActive() || !canRequestUpload(file)) return;
      if (skipPendingApprovals && hasApproval(file)) return;
      const checkState = shouldUpload?.(file);

      if (checkState instanceof Promise) {
        // Approval may unmount synchronously; still handle a rejected promise.
        const pending = isUploaderActive() ? createApproval(file) : null;
        if (pending) uploadingCount.current++;
        checkState.then(
          res => {
            if (pending) handleUploadApproval(pending, res);
          },
          () => {
            if (pending) handleUploadApproval(pending, false);
          }
        );
        return;
      }

      // Files supplied without a status require asynchronous approval to start.
      if (checkState === false || file.status !== 'inited') return;

      uploadingCount.current++;
      handleUploadFile(file);
    });

    cleanInputValue();
  });

  const handleUploadTriggerChange = useEventCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const files: File[] = getFiles(event);
      const newFileList: FileType[] = [];

      Array.from(files).forEach((file: File) => {
        newFileList.push({
          blobFile: file,
          name: file.name,
          status: 'inited',
          fileKey: guid()
        });
      });

      const nextFileList = [...fileList.current, ...newFileList];
      const checkState = shouldQueueUpdate?.(nextFileList, newFileList);

      if (checkState === false) {
        cleanInputValue();
        return;
      }

      const upload = () => {
        if (!isUploaderActive()) return;
        onChange?.(nextFileList, event);

        if (rootRef.current) {
          dispatch({ type: 'push', files: newFileList }, () => {
            autoUpload && handleAjaxUpload(true);
          });
        }
      };

      if (checkState instanceof Promise) {
        checkState.then(res => {
          if (res) upload();
          else cleanInputValue();
        }, cleanInputValue);
        return;
      }

      upload();
    }
  );

  const handleRemoveFile = useEventCallback((fileKey: string | number, event: React.MouseEvent) => {
    requestFocus(fileKey, event, 'remove');
    const file: any = find(fileList.current, f => f.fileKey === fileKey);
    const nextFileList = fileList.current.filter(f => f.fileKey !== fileKey);

    const canceledFiles = cancelApprovals(pendingFile => pendingFile.fileKey === fileKey);
    const canceledRequests = cancelRequests(uploadingFile => uploadingFile.fileKey === fileKey);
    uploadingCount.current -= canceledRequests;
    if (canceledFiles.length || canceledRequests) {
      uploadResults.current.failed.push(file);
      completeUploadBatch();
    }

    dispatch({ type: 'remove', fileKey });

    onRemove?.(file);
    onChange?.(nextFileList, event);
    cleanInputValue();
    completeFocusRequest();
  });

  const handleReupload = useEventCallback((file: FileType, event: React.MouseEvent) => {
    requestFocus(file.fileKey, event, 'retry');
    if (autoUpload) {
      uploadingCount.current++;
      handleUploadFile(file);
    }
    onReupload?.(file);
    completeFocusRequest();
  });

  // public API
  const start = useCallback(
    (file?: FileType) => {
      if (!isUploaderActive()) return;
      if (file) {
        uploadingCount.current++;
        handleUploadFile(file);
        return;
      }
      handleAjaxUpload();
    },
    [handleAjaxUpload, handleUploadFile, isUploaderActive]
  );

  useImperativeHandle(ref, () => ({
    root: rootRef.current,
    start
  }));

  const renderList = [
    <UploadTrigger
      {...rest}
      locale={locale}
      name={name}
      key="trigger"
      multiple={multiple}
      draggable={draggable}
      disabled={disabled}
      readOnly={readOnly}
      accept={accept}
      ref={trigger}
      onChange={handleUploadTriggerChange}
      as={toggleAs}
    >
      {children}
    </UploadTrigger>
  ];

  if (fileListVisible) {
    renderList.push(
      <div key="items" className={prefix('file-items')}>
        {fileList.current.map(file => (
          <FileItem
            ref={element => registerFile(file.fileKey, element)}
            locale={locale}
            key={`${typeof file.fileKey}:${file.fileKey}`}
            file={file}
            maxPreviewFileSize={maxPreviewFileSize}
            listType={listType}
            disabled={disabledFileItem}
            onPreview={onPreview}
            onReupload={handleReupload}
            onCancel={handleRemoveFile}
            renderFileInfo={renderFileInfo}
            renderThumbnail={renderThumbnail}
            removable={removable && !readOnly && !plaintext}
            allowReupload={!readOnly && !plaintext}
          />
        ))}
      </div>
    );
  }

  const dataAttributes = {
    'data-list-type': listType,
    'data-draggable': draggable
  };

  if (plaintext) {
    return (
      <Plaintext localeKey="notUploaded" className={classes} {...dataAttributes}>
        {fileList.current.length ? renderList[1] : null}
      </Plaintext>
    );
  }

  if (listType === 'picture') {
    renderList.reverse();
  }

  return (
    <Box
      as={as}
      ref={rootRef}
      role={typeof as === 'string' && !['div', 'span'].includes(as) ? undefined : 'group'}
      tabIndex={-1}
      aria-label={rest['aria-label'] || locale?.upload}
      aria-labelledby={rest['aria-labelledby']}
      className={classes}
      style={style}
      {...dataAttributes}
    >
      {renderList}
    </Box>
  );
});

Uploader.displayName = 'Uploader';

export default Uploader;
